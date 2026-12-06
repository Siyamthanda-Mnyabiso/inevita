import { publicClient, hasSupabase } from "@/lib/supabase/public";
import { defaultServices, defaultSettings } from "@/lib/defaults";

const TYPES = ["contact", "consultation"];

const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Light per-instance rate limit: 5 submissions per IP every 10 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill this hidden field.
  if (body.website) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return Response.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const db = hasSupabase ? publicClient() : null;

  // Allowed services and time slots come from the database, falling back to defaults.
  let serviceNames = defaultServices.map((s) => s.name);
  let settings = defaultSettings;
  if (db) {
    const [s, st] = await Promise.all([
      db.from("services").select("name").eq("visible", true),
      db.from("settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    if (s.data?.length) serviceNames = s.data.map((x) => x.name);
    if (st.data) settings = st.data;
  }

  const type = TYPES.includes(body.type) ? body.type : "contact";
  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const company = clean(body.company, 150);
  const message = clean(body.message, 4000);
  const date = clean(body.date, 20);
  const time = clean(body.time, 40);
  const services = Array.isArray(body.services) ? body.services.filter((s) => serviceNames.includes(s)).slice(0, 10) : [];

  if (!name) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!message) return Response.json({ error: "Please tell us a bit about your project." }, { status: 400 });

  // 1. Save the request. This is the source of truth the admin panel reads.
  let saved = false;
  if (db) {
    const { error } = await db.from("consultations").insert({
      kind: type,
      name,
      email,
      company: company || null,
      services,
      preferred_date: type === "consultation" ? date || null : null,
      preferred_time: type === "consultation" ? time || null : null,
      message,
    });
    if (error) {
      console.error("Contact form: could not save request", error.message);
    } else {
      saved = true;
    }
  }

  // 2. Optional email notification (Resend). Never blocks a saved request.
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  let emailed = false;
  if (key && to && settings.notify_enabled !== false) {
    const subject = type === "consultation" ? `Consultation request from ${name}` : `New enquiry from ${name}`;
    const rows = [
      ["Type", type === "consultation" ? "Book a consultation" : "General enquiry"],
      ["Name", name],
      ["Email", email],
      ["Company", company || "-"],
      ["Services", services.join(", ") || "-"],
      ...(type === "consultation" ? [["Preferred date", date || "-"], ["Preferred time", time || "-"]] : []),
      ["Message", message],
    ];
    const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
    const html = `<table cellpadding="6">${rows
      .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table>`;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || "Inevita Website <onboarding@resend.dev>",
          to: [to],
          reply_to: email,
          subject,
          text,
          html,
        }),
      });
      emailed = res.ok;
      if (!res.ok) console.error("Contact form: email provider error", res.status, await res.text());
    } catch (e) {
      console.error("Contact form: email failed", e);
    }
  }

  if (saved || emailed) return Response.json({ ok: true });

  if (process.env.NODE_ENV === "development") {
    console.log(`\n[contact form] ${type} from ${name} <${email}>\n${message}\n`);
    return Response.json({ ok: true });
  }
  return Response.json({ error: "Messages can't be sent right now. Please email us directly." }, { status: 503 });
}
