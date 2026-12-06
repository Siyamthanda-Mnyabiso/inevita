"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/executive/actions";

const links = [
  ["/executive", "Dashboard"],
  ["/executive/consultations", "Consultations"],
  ["/executive/work", "Work"],
  ["/executive/services", "Services"],
  ["/executive/settings", "Settings"],
];

export default function AdminNav({ email }) {
  const path = usePathname();
  const on = (href) => (href === "/executive" ? path === href : path.startsWith(href));
  return (
    <aside className="flex flex-col gap-4 border-b border-foreground/10 bg-white p-4 lg:sticky lg:top-0 lg:h-svh lg:justify-between lg:border-b-0 lg:border-r lg:p-6">
      <div className="flex flex-col gap-4 lg:gap-10">
        <Link href="/executive" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="h-7 w-auto" />
          Inevita
          <span className="font-sans text-xs font-medium uppercase tracking-widest text-foreground/50">Admin</span>
        </Link>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={on(href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                on(href) ? "bg-lime text-[#121212]" : "text-foreground/70 hover:bg-foreground/[0.06]"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm lg:flex-col lg:items-start">
        <span className="truncate text-foreground/60">{email}</span>
        <div className="flex gap-4">
          <Link href="/" target="_blank" className="font-medium underline-offset-4 hover:underline">View site</Link>
          <form action={signOut}>
            <button type="submit" className="font-medium underline-offset-4 hover:underline">Sign out</button>
          </form>
        </div>
      </div>
    </aside>
  );
}
