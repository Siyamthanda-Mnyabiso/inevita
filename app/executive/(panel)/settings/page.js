import { requireAdmin } from "@/lib/admin";
import { PageHead } from "@/components/admin/ui";
import { defaultSettings } from "@/lib/defaults";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Settings | Inevita Admin" };

export default async function SettingsPage() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("settings").select("*").eq("id", 1).maybeSingle();
  return (
    <>
      <PageHead title="Settings" sub="Site details and how consultation requests behave." />
      <SettingsForm settings={data ?? defaultSettings} />
    </>
  );
}
