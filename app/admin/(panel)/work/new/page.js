import { requireAdmin } from "@/lib/admin";
import { PageHead } from "@/components/admin/ui";
import ProjectForm from "../ProjectForm";

export const metadata = { title: "New project | Inevita Admin" };

export default async function NewProject() {
  const { sb } = await requireAdmin();
  const [{ data: services = [] }, { data: last }] = await Promise.all([
    sb.from("services").select("name").order("position"),
    sb.from("projects").select("position").order("position", { ascending: false }).limit(1),
  ]);
  return (
    <>
      <PageHead title="New project" />
      <ProjectForm project={{ position: (last?.[0]?.position ?? 0) + 1, status: "draft" }} serviceNames={services.map((s) => s.name)} />
    </>
  );
}
