"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  ["/work", "Work"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 md:pt-5">
      <div className="pointer-events-auto relative">
        <nav
          aria-label="Main"
          className="flex items-center gap-1 rounded-full bg-white/90 py-2 pl-4 pr-2 shadow-sm backdrop-blur-md md:gap-2"
        >
          <Link href="/" className="mr-1 flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground md:mr-3 md:text-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="h-7 w-auto md:h-8" />
            Inevita
          </Link>

          <ul className="hidden items-center md:flex">
            {links.map(([href, label]) => {
              const on = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={on ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-foreground ${
                      on ? "text-foreground" : "text-foreground/60"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/contact"
            className="hidden rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-lime hover:text-[#121212] md:block"
          >
            Book a call
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-white md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>

        {open && (
          <ul
            id="mobile-menu"
            className="absolute right-0 mt-2 w-56 overflow-hidden rounded-3xl bg-white p-2 shadow-lg md:hidden"
          >
            {links.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-base font-medium hover:bg-foreground/[0.05]"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="p-1">
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="block rounded-full bg-lime px-4 py-3 text-center text-base font-semibold text-[#121212]"
              >
                Book a call
              </Link>
            </li>
          </ul>
        )}
      </div>
    </header>
  );
}
