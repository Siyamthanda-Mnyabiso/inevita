import { cache } from "react";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";

// Every admin page and server action goes through this. Row level security in
// the database is the real lock; this gives a clean redirect and a client.
export const requireAdmin = cache(async () => {
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/executive/login");

  const { data: row } = await sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!row) redirect("/executive/login?error=denied");

  return { sb, user };
});
