"use server";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { serverClient } from "@/lib/supabase/server";
import { publicClient } from "@/lib/supabase/public";

const str = (fd, key, max) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const strList = (fd, key, max = 200, limit = 30) =>
  fd
    .getAll(key)
    .filter((v) => typeof v === "string")
    .map((v) => v.trim().slice(0, max))
    .filter(Boolean)
    .slice(0, limit);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export async function signIn(_prev, fd) {
  const email = str(fd, "email", 200);
  const password = typeof fd.get("password") === "string" ? fd.get("password") : "";
  if (!email || !password) return { error: "Enter your email and password." };

  const sb = await serverClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "That email and password did not match." };

  const { data: row } = await sb.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!row) {
    // First-time setup: succeeds only for the allowed email while no admin exists.
    const { data: claimed } = await sb.rpc("claim_first_admin");
    if (!claimed) {
      await sb.auth.signOut();
      return { error: "This account does not have admin access." };
    }
  }
  redirect("/executive");
}

// One-time setup: create the first admin account. The database only allows
// this while no admin exists and only for the pre-approved email.
export async function setupAdmin(_prev, fd) {
  const email = str(fd, "email", 200).toLowerCase();
  const password = typeof fd.get("password") === "string" ? fd.get("password") : "";
  const confirm = typeof fd.get("confirm") === "string" ? fd.get("confirm") : "";

  const open = await publicClient().rpc("admin_setup_open");
  if (open.data !== true) redirect("/executive/login");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 10) return { error: "Use a password of at least 10 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const sb = await serverClient();
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) return { error: error.message };

  // Email confirmation is switched on: no session until the link is clicked.
  if (!data.session) {
    return { info: "Check your inbox for a confirmation email, click the link, then sign in on the login page." };
  }

  const { data: claimed } = await sb.rpc("claim_first_admin");
  if (!claimed) {
    await sb.auth.signOut();
    return { error: "That email is not allowed to set up the admin account." };
  }
  redirect("/executive");
}

export async function signOut() {
  const sb = await serverClient();
  await sb.auth.signOut();
  redirect("/executive/login");
}

// ---------------------------------------------------------------------------
// Consultations
// ---------------------------------------------------------------------------
const STATUSES = ["new", "contacted", "scheduled", "completed"];

export async function setConsultationStatus(id, status) {
  const { sb } = await requireAdmin();
  if (!STATUSES.includes(status)) return { error: "Unknown status." };
  const { error } = await sb.from("consultations").update({ status }).eq("id", id);
  if (error) return { error: error.message };
  return { ok: true };
}

export async function saveConsultationNotes(id, notes) {
  const { sb } = await requireAdmin();
  const text = typeof notes === "string" ? notes.trim().slice(0, 4000) : "";
  const { error } = await sb.from("consultations").update({ notes: text || null }).eq("id", id);
  if (error) return { error: error.message };
  return { ok: true };
}

export async function deleteConsultation(id) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("consultations").delete().eq("id", id);
  if (error) return { error: error.message };
  redirect("/executive/consultations");
}

// ---------------------------------------------------------------------------
// Work
// ---------------------------------------------------------------------------
export async function saveProject(_prev, fd) {
  const { sb } = await requireAdmin();
  const id = str(fd, "id", 60);
  const row = {
    title: str(fd, "title", 120),
    slug: str(fd, "slug", 80).toLowerCase(),
    client: str(fd, "client", 120),
    year: str(fd, "year", 10),
    kind: str(fd, "kind", 120),
    services: strList(fd, "services", 120, 10),
    brief: str(fd, "brief", 5000),
    deliverables: strList(fd, "deliverables"),
    gallery: strList(fd, "gallery", 500, 12),
    cover_url: str(fd, "cover_url", 500) || null,
    status: str(fd, "status", 20) === "published" ? "published" : "draft",
    position: Math.max(0, parseInt(str(fd, "position", 6), 10) || 0),
  };
  if (!row.title) return { error: "Add a title." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug)) {
    return { error: "The page address can only use lowercase letters, numbers and single hyphens." };
  }

  const q = id ? sb.from("projects").update(row).eq("id", id) : sb.from("projects").insert(row);
  const { error } = await q;
  if (error) {
    return { error: error.code === "23505" ? "Another project already uses that page address." : error.message };
  }
  updateTag("projects");
  redirect("/executive/work");
}

export async function deleteProject(id) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("projects").delete().eq("id", id);
  if (error) return { error: error.message };
  updateTag("projects");
  redirect("/executive/work");
}

// ---------------------------------------------------------------------------
// Services (called from the client editor with plain objects)
// ---------------------------------------------------------------------------
const COLORS = ["lime", "surface", "ink", "amber"];

export async function saveService(input) {
  const { sb } = await requireAdmin();
  const row = {
    name: String(input?.name ?? "").trim().slice(0, 120),
    description: String(input?.description ?? "").trim().slice(0, 1000),
    capabilities: (Array.isArray(input?.capabilities) ? input.capabilities : [])
      .map((c) => String(c).trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 30),
    color: COLORS.includes(input?.color) ? input.color : "lime",
    visible: input?.visible !== false,
  };
  if (!row.name) return { error: "Add a name for the service." };

  if (input?.id) {
    const { data, error } = await sb.from("services").update(row).eq("id", input.id).select("id").single();
    if (error) return { error: error.message };
    updateTag("services");
    return { ok: true, id: data.id };
  }
  const { data: last } = await sb.from("services").select("position").order("position", { ascending: false }).limit(1);
  const position = (last?.[0]?.position ?? 0) + 1;
  const { data, error } = await sb.from("services").insert({ ...row, position }).select("id").single();
  if (error) return { error: error.message };
  updateTag("services");
  return { ok: true, id: data.id };
}

export async function deleteService(id) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("services").delete().eq("id", id);
  if (error) return { error: error.message };
  updateTag("services");
  return { ok: true };
}

export async function reorderServices(ids) {
  const { sb } = await requireAdmin();
  if (!Array.isArray(ids)) return { error: "Invalid order." };
  const results = await Promise.all(
    ids.map((id, i) => sb.from("services").update({ position: i + 1 }).eq("id", id)),
  );
  const failed = results.find((r) => r.error);
  if (failed) return { error: failed.error.message };
  updateTag("services");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
export async function saveSettings(_prev, fd) {
  const { sb } = await requireAdmin();
  const email = str(fd, "public_email", 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid public email." };
  const times = strList(fd, "time_options", 60, 12);
  const { error } = await sb
    .from("settings")
    .update({
      public_email: email,
      site_title: str(fd, "site_title", 80) || "Inevita",
      site_description: str(fd, "site_description", 300),
      time_options: times,
      notify_enabled: fd.get("notify_enabled") === "on",
    })
    .eq("id", 1);
  if (error) return { error: error.message };
  updateTag("settings");
  return { ok: true };
}
