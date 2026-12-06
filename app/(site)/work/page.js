import CtaBand from "@/components/CtaBand";
import WorkGrid from "@/components/WorkGrid";
import { getProjects, getServices } from "@/lib/content";

export const metadata = {
  title: "Work | Inevita",
  description: "Brands we have helped define, shape and launch across strategy, film, content and motion.",
};

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export default async function WorkPage() {
  const [projects, services] = await Promise.all([getProjects(), getServices()]);
  return (
    <main className="relative z-10">
      <section className={`${wrap} pt-36 pb-12 md:pt-48 md:pb-16`}>
        <p className="mb-8 font-sans text-xs uppercase tracking-widest text-foreground/50">Selected work</p>
        <h1 className="text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.92] tracking-tighter">
          Work worth
          <br />
          <span className="-mx-[0.05em] rounded-[0.12em] bg-lime px-[0.15em] text-[#121212]">remembering.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-foreground/70 md:text-xl">
          A look at brands we have helped define, shape and launch across strategy, film, content and motion.
        </p>
      </section>
      <section className={`${wrap} pb-24 md:pb-32`}>
        <WorkGrid projects={projects} filters={services.map((s) => s.name)} />
      </section>
      <CtaBand />
    </main>
  );
}
