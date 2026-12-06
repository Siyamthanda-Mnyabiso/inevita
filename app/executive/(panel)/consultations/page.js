import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { Card, PageHead, STATUS_LABEL, fmtDate, statusCls } from "@/components/admin/ui";

export const metadata = { title: "Consultations | Inevita Admin" };

const TABS = [["all", "All"], ["new", "New"], ["contacted", "Contacted"], ["scheduled", "Scheduled"], ["completed", "Completed"]];

export default async function Consultations({ searchParams }) {
  const { status = "all", q = "" } = await searchParams;
  const { sb } = await requireAdmin();

  let query = sb.from("consultations").select("id,name,email,company,kind,status,created_at,services").order("created_at", { ascending: false }).limit(200);
  if (STATUS_LABEL[status]) query = query.eq("status", status);
  const term = q.trim().replace(/[%,()]/g, "");
  if (term) query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,company.ilike.%${term}%`);
  const { data = [], error } = await query;

  return (
    <>
      <PageHead title="Consultations" sub="Requests from the contact and booking forms." />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map(([k, label]) => (
            <Link
              key={k}
              href={`/executive/consultations?status=${k}${term ? `&q=${encodeURIComponent(term)}` : ""}`}
              aria-current={status === k ? "page" : undefined}
              className={`rounded-full px-5 py-2.5 text-sm font-medium ${status === k ? "bg-foreground text-white" : "bg-white hover:bg-foreground/[0.06]"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        <form className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={term} placeholder="Search name, email, company" aria-label="Search" className="w-64 rounded-full border border-foreground/15 bg-white px-5 py-2.5 text-sm outline-none focus:border-foreground" />
          <button className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-white">Search</button>
        </form>
      </div>

      <Card className="!p-0 overflow-hidden">
        {error && <p className="p-6 text-red-700">Could not load requests: {error.message}</p>}
        {!error && data.length === 0 && <p className="p-6 text-foreground/60">No requests match.</p>}
        {data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="text-foreground/50">
                <tr>
                  {["Name", "Type", "Services", "Received", "Status"].map((h) => (
                    <th key={h} className="px-6 py-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.id} className="border-t border-foreground/10 hover:bg-foreground/[0.03]">
                    <td className="px-6 py-4">
                      <Link href={`/executive/consultations/${c.id}`} className="font-medium hover:underline">{c.name}</Link>
                      <div className="text-foreground/50">{c.company || c.email}</div>
                    </td>
                    <td className="px-6 py-4">{c.kind === "consultation" ? "Consultation" : "Enquiry"}</td>
                    <td className="max-w-56 truncate px-6 py-4 text-foreground/70">{c.services.join(", ") || "-"}</td>
                    <td className="whitespace-nowrap px-6 py-4">{fmtDate(c.created_at)}</td>
                    <td className={`px-6 py-4 ${statusCls(c.status)}`}>{STATUS_LABEL[c.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
