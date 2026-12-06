import { requireAdmin } from "@/lib/admin";
import { PageHead } from "@/components/admin/ui";
import ServicesEditor from "./ServicesEditor";

export const metadata = { title: "Services | Inevita Admin" };

export default async function ServicesAdmin() {
  const { sb } = await requireAdmin();
  const { data = [] } = await sb.from("services").select("*").order("position");
  return (
    <>
      <PageHead title="Services" sub="Add, edit, reorder or remove the services shown on the site." />
      <ServicesEditor initial={data} />
    </>
  );
}
