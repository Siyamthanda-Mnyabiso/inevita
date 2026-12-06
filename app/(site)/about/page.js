import CtaBand from "@/components/CtaBand";
import { Fade } from "@/components/Reveal";

export const metadata = {
  title: "About | Inevita",
  description: "Inevita helps brands evolve through strategic thinking, cultural understanding and creative execution.",
};

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";
const hl = "bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]";

const beliefs = [
  ["Listen first", "Every project starts by learning the business, the audience and the culture around it.", "bg-lime text-[#121212]"],
  ["One clear idea", "One clear idea, then the look and voice to carry it.", "bg-foreground text-white"],
  ["Finish properly", "Out the door, then we keep improving it.", "bg-[#f59e0b] text-[#121212]"],
];

export default function AboutPage() {
  return (
    <main className="relative z-10">
      <section className={`${wrap} pt-36 pb-20 md:pt-48 md:pb-32`}>
        <p className="mb-8 font-sans text-xs uppercase tracking-widest text-foreground/50">About</p>
        <h1 className="text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.92] tracking-tighter">
          We design the
          <br />
          moment a stranger
          <br />
          <span className={hl}>decides.</span>
        </h1>
      </section>

      <section className={`${wrap} grid gap-8 pb-24 md:grid-cols-[1fr_2fr] md:gap-20 md:pb-32`}>
        <h2 className="text-3xl font-semibold tracking-tight">Who we are</h2>
        <div className="space-y-6 text-xl leading-relaxed md:text-2xl">
          <p>
            Inevita helps brands evolve through strategic thinking, cultural understanding and creative execution.
          </p>
          <p className="text-foreground/70">
            From defining a brand&apos;s direction to producing the work that brings its vision to life, we connect
            intention with meaningful creative output.
          </p>
        </div>
      </section>

      <section className={`${wrap} pb-24 md:pb-32`}>
        <Fade>
          <h2 className="mb-10 text-4xl font-semibold tracking-tighter md:text-5xl">What we believe</h2>
        </Fade>
        <div className="grid gap-6 md:grid-cols-3">
          {beliefs.map(([t, d, c], i) => (
            <Fade key={t} delay={i * 0.08}>
              <div className={`flex min-h-80 flex-col justify-between rounded-3xl p-8 md:p-10 ${c}`}>
                <h3 className="text-3xl font-semibold tracking-tighter md:text-4xl">{t}</h3>
                <p className="text-base">{d}</p>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      <section className="overflow-hidden pb-24 md:pb-32" aria-hidden>
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap text-[18vw] font-semibold leading-none tracking-tighter md:text-[10vw]">
          {[0, 1].map((k) => (
            <span key={k} className="flex gap-12">
              <span>Strategy</span><span className={hl}>Production</span>
              <span>Content</span><span className={hl}>Motion</span>
              <span>Innovation</span><span className={hl}>AI</span>
            </span>
          ))}
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
