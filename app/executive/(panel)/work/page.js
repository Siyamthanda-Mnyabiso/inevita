import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { Card, LinkButton, PageHead } from "@/components/admin/ui";

export const metadata = { title: "Work | Inevita Admin" };

export default async function WorkList() {
  const { sb } = await requireAdmin();
  const { data = [], error } = await sb.from("projects").select("id,title,client,year,kind,status,cover_url,position").order("position");

  return (
    <>
      <PageHead title="Work" sub="Projects shown on the Work page and the home page." action={<LinkButton href="/executive/work/new">Add project</LinkButton>} />
      <Card className="!p-0 overflow-hidden">
        {error && <p className="p-6 text-red-700">Could not load projects: {error.message}</p>}
        {!error && data.length === 0 && <p className="p-6 text-foreground/60">No projects yet.</p>}
        <ul>
          {data.map((p, i) => (
            <li key={p.id} className={i ? "border-t border-foreground/10" : ""}>
              <Link href={`/executive/work/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-foreground/[0.03] md:gap-6 md:px-6">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-foreground/[0.06]">
                  {p.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-semibold tracking-tight">{p.title}</p>
                  <p className="truncate text-sm text-foreground/60">{[p.kind, p.year].filter(Boolean).join(" / ")}</p>
                </div>
                <span className={`text-sm ${p.status === "published" ? "font-semibold" : "text-foreground/50"}`}>
                  {p.status === "published" ? "Published" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
