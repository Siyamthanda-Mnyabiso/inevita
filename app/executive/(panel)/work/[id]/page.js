import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { PageHead } from "@/components/admin/ui";
import ProjectForm from "../ProjectForm";

export const metadata = { title: "Edit project | Inevita Admin" };

export default async function EditProject({ params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sb } = await requireAdmin();
  const [{ data: project }, { data: services = [] }] = await Promise.all([
    sb.from("projects").select("*").eq("id", id).maybeSingle(),
    sb.from("services").select("name").order("position"),
  ]);
  if (!project) notFound();
  return (
    <>
      <PageHead title={project.title} sub="Edit project" />
      <ProjectForm project={project} serviceNames={services.map((s) => s.name)} />
    </>
  );
}
