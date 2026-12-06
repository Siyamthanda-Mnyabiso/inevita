import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import ProcessStack from "@/components/ProcessStack";
import { getServices } from "@/lib/content";
import { colorMap } from "@/lib/defaults";

export const metadata = {
  title: "Services | Inevita",
  description:
    "Brand and cultural strategy, video production, social content and motion design for brands that want to feel inevitable.",
};

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <main className="relative z-10">
      <section className={`${wrap} pt-36 pb-16 md:pt-48 md:pb-24`}>
        <p className="mb-8 font-sans text-xs uppercase tracking-widest text-foreground/50">Our Services</p>
        <h1 className="text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.92] tracking-tighter">
          One studio,
          <br />
          <span className="-mx-[0.05em] rounded-[0.12em] bg-lime px-[0.15em] text-[#121212]">
            {services.length === 4 ? "four disciplines." : "many disciplines."}
          </span>
        </h1>
        <p className="mt-8 max-w-3xl text-lg text-foreground/70 md:text-xl">
          We help brands evolve through strategic thinking, cultural understanding and creative execution. From
          defining a brand&apos;s direction to producing the work that brings its vision to life, we connect
          intention with meaningful creative output.
        </p>
      </section>

      <section className={`${wrap} flex flex-col gap-6 pb-24 md:pb-32`}>
        {services.map((s) => {
          const c = colorMap[s.color] ?? colorMap.lime;
          const dark = s.color === "ink";
          return (
            <article
              key={s.id}
              className="grid gap-10 rounded-[2rem] p-8 md:grid-cols-12 md:gap-16 md:p-20"
              style={{ backgroundColor: c.bg, color: c.fg }}
            >
              <h2 className="text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[0.98] tracking-tighter md:col-span-6">
                {s.name}
              </h2>
              <div className="md:col-span-6">
                <p className="text-lg md:text-xl">{s.description}</p>
                {s.capabilities.length > 0 && (
                  <ul className={`mt-8 space-y-2.5 border-t pt-8 text-base ${dark ? "border-white/20 text-white/70" : "border-black/15 text-foreground/70"}`}>
                    {s.capabilities.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                <Link href="/work" data-cursor className="mt-10 inline-block text-sm font-semibold underline underline-offset-4">
                  See related work
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <ProcessStack />
      <CtaBand />
    </main>
  );
}
