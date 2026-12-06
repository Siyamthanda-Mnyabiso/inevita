import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { Card, PageHead, STATUS_LABEL, fmtDate, statusCls } from "@/components/admin/ui";

export default async function Dashboard() {
  const { sb } = await requireAdmin();
  const count = (q) => q.then((r) => r.count ?? 0);
  const [newC, schedC, total, published, drafts, recent] = await Promise.all([
    count(sb.from("consultations").select("*", { count: "exact", head: true }).eq("status", "new")),
    count(sb.from("consultations").select("*", { count: "exact", head: true }).eq("status", "scheduled")),
    count(sb.from("consultations").select("*", { count: "exact", head: true })),
    count(sb.from("projects").select("*", { count: "exact", head: true }).eq("status", "published")),
    count(sb.from("projects").select("*", { count: "exact", head: true }).eq("status", "draft")),
    sb.from("consultations").select("id,name,kind,status,created_at,services").order("created_at", { ascending: false }).limit(6),
  ]);

  const stats = [
    ["New requests", newC],
    ["Scheduled", schedC],
    ["All requests", total],
    ["Published projects", published],
  ];

  return (
    <>
      <PageHead title="Dashboard" sub={drafts ? `${drafts} draft project${drafts === 1 ? "" : "s"} not yet published.` : "Everything is up to date."} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([k, v], i) => (
          <Card key={k} className={i === 0 ? "!bg-lime text-[#121212]" : ""}>
            <p className="text-sm">{k}</p>
            <p className="mt-6 text-5xl font-semibold tracking-tighter">{v}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6 !p-0">
        <div className="flex items-center justify-between p-6">
          <h2 className="text-xl font-semibold tracking-tight">Recent requests</h2>
          <Link href="/executive/consultations" className="text-sm font-medium underline-offset-4 hover:underline">View all</Link>
        </div>
        {recent.data?.length ? (
          <ul>
            {recent.data.map((c) => (
              <li key={c.id} className="border-t border-foreground/10">
                <Link href={`/executive/consultations/${c.id}`} className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 hover:bg-foreground/[0.03]">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-sm text-foreground/60">
                    {c.kind === "consultation" ? "Consultation" : "Enquiry"} · {fmtDate(c.created_at)}
                  </span>
                  <span className={`w-24 text-right text-sm ${statusCls(c.status)}`}>{STATUS_LABEL[c.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-foreground/10 p-6 text-foreground/60">No requests yet.</p>
        )}
      </Card>
    </>
  );
}
