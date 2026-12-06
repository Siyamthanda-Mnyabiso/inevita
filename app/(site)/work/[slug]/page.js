import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/components/CtaBand";
import { getProject, getProjects } from "@/lib/content";

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  return p
    ? { title: `${p.title} | Inevita`, description: p.brief?.slice(0, 160) || `${p.title}, ${p.kind}` }
    : { title: "Work | Inevita" };
}

function Ghost({ title, className = "" }) {
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-100 to-neutral-200 ${className}`}>
      <span className="text-[10vw] font-semibold tracking-tighter text-foreground/10 md:text-[6vw]">{title}</span>
    </div>
  );
}

function Media({ url, title, className }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={`w-full rounded-3xl object-cover ${className}`} />
  ) : (
    <Ghost title={title} className={className} />
  );
}

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const i = all.findIndex((p) => p.slug === project.slug);
  const next = all.length > 1 ? all[(i + 1) % all.length] : null;

  const meta = [
    ["Client", project.client],
    ["Services", project.services.join(", ")],
    ["Year", project.year],
    ["Type", project.kind],
  ].filter(([, v]) => v);

  return (
    <main className="relative z-10">
      <section className={`${wrap} pt-36 md:pt-48`}>
        <Link href="/work" className="text-sm font-medium text-foreground/60 hover:text-foreground">
          Back to work
        </Link>
        <h1 className="mt-8 text-[clamp(3.5rem,13vw,10rem)] font-semibold leading-[0.9] tracking-tighter">
          {project.title}
        </h1>
        {meta.length > 0 && (
          <dl className="mt-10 flex flex-wrap gap-x-16 gap-y-6">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="font-sans text-xs uppercase tracking-widest text-foreground/50">{k}</dt>
                <dd className="mt-2 text-lg">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className={`${wrap} mt-12`}>
        <Media url={project.cover_url} title={project.title} className="aspect-[16/10] md:aspect-[16/8]" />
      </section>

      {project.brief && (
        <section className={`${wrap} grid gap-8 py-24 md:grid-cols-[1fr_2fr] md:gap-20 md:py-32`}>
          <h2 className="text-3xl font-semibold tracking-tight">The brief</h2>
          <p className="whitespace-pre-line text-xl leading-relaxed md:text-2xl">{project.brief}</p>
        </section>
      )}

      {project.gallery.length > 0 && (
        <section className={`${wrap} grid gap-6 ${project.brief ? "" : "mt-24"} md:grid-cols-2`}>
          {project.gallery.map((url, n) => (
            <Media
              key={url}
              url={url}
              title={project.title}
              className={`aspect-[4/3] ${project.gallery.length % 2 === 1 && n === 0 ? "md:col-span-2 md:aspect-[16/8]" : ""}`}
            />
          ))}
        </section>
      )}

      {project.deliverables.length > 0 && (
        <section className={`${wrap} mt-24 md:mt-32`}>
          <div className="rounded-[2rem] bg-foreground p-8 text-white md:p-20">
            <h2 className="text-4xl font-semibold tracking-tighter md:text-5xl">What we delivered</h2>
            <ul className="mt-12">
              {project.deliverables.map((d) => (
                <li key={d} className="border-t border-white/15 py-5 text-xl font-semibold tracking-tight md:text-2xl">
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {next && (
        <section className={`${wrap} py-24 md:py-32`}>
          <p className="mb-6 font-sans text-xs uppercase tracking-widest text-foreground/50">Next project</p>
          <Link
            href={`/work/${next.slug}`}
            data-cursor
            className="flex items-center justify-between gap-6 border-y border-foreground/15 py-10 transition-colors hover:text-foreground/60"
          >
            <span className="text-[clamp(2.5rem,8vw,7rem)] font-semibold leading-none tracking-tighter">{next.title}</span>
            <span aria-hidden className="text-4xl md:text-6xl">&#8599;</span>
          </Link>
        </section>
      )}

      <CtaBand />
    </main>
  );
}
