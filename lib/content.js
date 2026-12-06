import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase, publicClient } from "@/lib/supabase/public";
import { defaultProjects, defaultServices, defaultSettings } from "@/lib/defaults";

// Public content readers. Each result is cached and tagged, and the admin
// server actions expire the tag, so edits show up straight away.

export async function getServices() {
  "use cache";
  cacheTag("services");
  cacheLife("hours");
  if (!hasSupabase) return defaultServices;
  const { data, error } = await publicClient()
    .from("services")
    .select("*")
    .eq("visible", true)
    .order("position");
  if (error) {
    cacheLife("seconds");
    return defaultServices;
  }
  return data;
}

export async function getProjects() {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");
  if (!hasSupabase) return defaultProjects;
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("position");
  if (error) {
    cacheLife("seconds");
    return defaultProjects;
  }
  return data;
}

export async function getProject(slug) {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");
  if (!hasSupabase) return defaultProjects.find((p) => p.slug === slug) ?? null;
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    cacheLife("seconds");
    return defaultProjects.find((p) => p.slug === slug) ?? null;
  }
  return data;
}

export async function getSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  if (!hasSupabase) return defaultSettings;
  const { data, error } = await publicClient().from("settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) {
    cacheLife("seconds");
    return defaultSettings;
  }
  return data;
}
