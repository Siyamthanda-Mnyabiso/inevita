import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { Card, fmtDate } from "@/components/admin/ui";
import ConsultationControls from "./Controls";

export const metadata = { title: "Request | Inevita Admin" };

export default async function ConsultationDetail({ params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sb } = await requireAdmin();
  const { data: c } = await sb.from("consultations").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  const rows = [
    ["Email", <a key="e" href={`mailto:${c.email}`} className="underline underline-offset-4">{c.email}</a>],
    ["Company", c.company || "-"],
    ["Services", c.services.join(", ") || "-"],
    ...(c.kind === "consultation" ? [["Preferred date", c.preferred_date || "-"], ["Preferred time", c.preferred_time || "-"]] : []),
    ["Received", fmtDate(c.created_at)],
  ];

  return (
    <>
      <Link href="/executive/consultations" className="text-sm font-medium text-foreground/60 hover:text-foreground">Back to consultations</Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">{c.name}</h1>
      <p className="mt-1 text-foreground/60">{c.kind === "consultation" ? "Consultation request" : "General enquiry"}</p>

      <div className="mt-8 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <dl className="grid gap-5 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-widest text-foreground/50">{k}</dt>
                  <dd className="mt-1.5 break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <h2 className="text-xl font-semibold tracking-tight">Message</h2>
            <p className="mt-4 whitespace-pre-wrap leading-relaxed">{c.message}</p>
          </Card>
        </div>
        <ConsultationControls id={c.id} status={c.status} notes={c.notes ?? ""} email={c.email} />
      </div>
    </>
  );
}
