import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import Loader from "@/components/Loader";
import ProcessStack from "@/components/ProcessStack";
import ServicesList from "@/components/ServicesList";
import ScrollLine from "@/components/ScrollLine";
import TrustedBy from "@/components/TrustedBy";
import { Fade, Words } from "@/components/Reveal";
import { getProjects, getServices, getSettings } from "@/lib/content";

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export default async function Home() {
  const [services, projects, settings] = await Promise.all([getServices(), getProjects(), getSettings()]);
  const work = projects.slice(0, 4);

  return (
    <>
      <Loader />

      <main id="top" className="relative overflow-x-clip">
        <ScrollLine />

        {/* Hero */}
        <section className={`${wrap} relative z-10 flex min-h-svh flex-col justify-end pb-16 pt-32`}>
          <h1 className="text-[clamp(2.5rem,13vw,13rem)] font-semibold leading-[0.88] tracking-tighter">
            <Words text="Made to feel" delay={1.4} />
            <br />
            <Words text="inevitable." className="bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]" delay={1.6} />
          </h1>
          <div className="mt-8 flex items-end justify-between gap-8 md:mt-12">
            <div className="max-w-md">
              <p className="text-base text-foreground/70 md:text-lg">
                We help brands evolve through strategic thinking, cultural understanding and
                creative execution.
              </p>
            </div>
            <span className="hidden font-sans text-xs uppercase tracking-widest text-foreground/50 md:block">
              Scroll to follow the line
            </span>
          </div>
        </section>

        {/* Manifesto */}
        <section className={`${wrap} relative z-10 py-32 md:py-64`}>
          <p className="max-w-5xl text-[clamp(1.75rem,4.5vw,4.5rem)] font-medium leading-[1.05] tracking-tight">
            <Words text="We don't chase attention. We design the moment where a stranger decides your brand was always meant to be theirs." />
          </p>
        </section>

        {/* Services */}
        <ServicesList services={services} />

        {/* Marquee */}
        <section className="relative z-10 overflow-hidden py-16 md:py-24">
          <div className="animate-marquee flex w-max gap-12 whitespace-nowrap text-[18vw] font-semibold md:text-[12vw] leading-none tracking-tighter">
            {[0, 1].map((k) => (
              <span key={k} className="flex gap-12" aria-hidden={k === 1}>
                <span>Strategy</span><span className="bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]">Production</span>
                <span>Content</span><span className="bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]">Motion</span>
                <span>Innovation</span><span className="bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]">AI</span>
              </span>
            ))}
          </div>
        </section>

        {/* Work */}
        <section id="work" className={`${wrap} relative z-10 py-20 md:py-32`}>
          <Fade>
            <div className="mb-10 flex items-baseline justify-between md:mb-16">
              <h2 className="font-sans text-xs uppercase tracking-widest text-foreground/60">Selected work</h2>
              <Link href="/work" data-cursor className="text-sm font-medium underline-offset-4 hover:underline">
                View all work
              </Link>
            </div>
          </Fade>
          <div className="grid gap-6 md:grid-cols-2">
            {work.map((p, i) => (
              <Fade key={p.id} delay={(i % 2) * 0.1} className={i % 2 ? "md:mt-24" : ""}>
                <Link href={`/work/${p.slug}`} data-cursor className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-100">
                    {p.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-neutral-100 to-neutral-200 transition-transform duration-700 group-hover:scale-110" />
                        <span className="absolute inset-0 grid place-items-center text-[9vw] font-semibold tracking-tighter text-foreground/10 transition-colors group-hover:text-foreground md:text-[5vw]">
                          {p.title}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
                    <span className="font-sans text-xs uppercase tracking-widest text-foreground/60">
                      {[p.kind, p.year].filter(Boolean).join(" / ")}
                    </span>
                  </div>
                </Link>
              </Fade>
            ))}
          </div>
        </section>
        <ProcessStack />

        <TrustedBy />

        {/* Contact */}
        <section id="contact" className={`${wrap} relative z-10 py-24 md:py-32`}>
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <div className="flex flex-col justify-between gap-12">
              <h2 className="text-[clamp(2.25rem,11vw,6rem)] font-semibold leading-[0.9] tracking-tighter lg:text-[clamp(2.25rem,5.2vw,6.5rem)]">
                <Words text="Let's make" />
                <br />
                <Words text="it inevitable." className="bg-lime px-[0.15em] -mx-[0.05em] rounded-[0.12em] text-[#121212]" />
              </h2>
              <a
                href={`mailto:${settings.public_email}`}
                data-cursor
                className="w-fit max-w-full break-all border-b-2 border-lime pb-1 text-xl font-medium sm:text-2xl md:text-3xl"
              >
                {settings.public_email}
              </a>
            </div>
            <Fade>
              <ContactForm services={services.map((s) => s.name)} times={settings.time_options} />
            </Fade>
          </div>
        </section>
      </main>
    </>
  );
}
