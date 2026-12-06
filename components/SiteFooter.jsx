import Link from "next/link";
import { getServices, getSettings } from "@/lib/content";

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export default async function SiteFooter() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  return (
    <footer className={`${wrap} relative z-10 border-t border-foreground/15 pt-16 pb-6 md:pt-24`}>
      <div className="flex flex-col justify-between gap-12 md:flex-row">
        <div className="flex flex-col gap-6">
          <p className="text-4xl font-semibold leading-[0.95] tracking-tighter md:text-6xl">
            Let&apos;s make
            <br />
            it inevitable.
          </p>
          <a
            href={`mailto:${settings.public_email}`}
            className="w-fit break-all border-b-2 border-lime pb-1 text-lg font-medium"
          >
            {settings.public_email}
          </a>
        </div>
        <div className="flex gap-16 text-base">
          <div>
            <h2 className="mb-4 font-sans text-xs uppercase tracking-widest text-foreground/50">Pages</h2>
            <ul className="space-y-3">
              {[["/work", "Work"], ["/services", "Services"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="hover:underline">{l}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-sans text-xs uppercase tracking-widest text-foreground/50">Services</h2>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href="/services" className="hover:underline">{s.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="mt-16 font-sans text-xs uppercase tracking-widest text-foreground/50">© 2026 Inevita</p>
    </footer>
  );
}
