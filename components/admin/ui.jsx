import Link from "next/link";

export const inputCls =
  "w-full rounded-xl border border-foreground/15 bg-white px-4 py-3 text-base outline-none transition-colors placeholder:text-foreground/40 focus:border-foreground";

export function PageHead({ title, sub, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-foreground/60">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function LinkButton({ href, children }) {
  return (
    <Link href={href} className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-lime hover:text-[#121212]">
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-2xl bg-white p-6 ${className}`}>{children}</div>;
}

export function Field({ label, hint, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-foreground/50">{hint}</p>}
    </div>
  );
}

export const STATUS_LABEL = { new: "New", contacted: "Contacted", scheduled: "Scheduled", completed: "Completed" };

export const statusCls = (s) =>
  ({
    new: "font-semibold text-foreground",
    contacted: "text-foreground/70",
    scheduled: "font-semibold text-foreground",
    completed: "text-foreground/40",
  })[s];

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
