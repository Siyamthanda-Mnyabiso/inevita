"use client";
import Link from "next/link";
import { useState } from "react";
import { Fade } from "@/components/Reveal";

export default function WorkGrid({ projects, filters }) {
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? projects : projects.filter((p) => p.services.includes(filter));
  const left = shown.filter((_, i) => i % 2 === 0);
  const right = shown.filter((_, i) => i % 2 === 1);

  const card = (p) => (
    <Fade key={p.id}>
      <Link href={`/work/${p.slug}`} data-cursor className="group block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-100">
          {p.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-neutral-100 to-neutral-200 transition-transform duration-700 group-hover:scale-105" />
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
  );

  return (
    <>
      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter work">
        {["All", ...filters].map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-5 py-3 text-sm font-medium transition-colors ${
              filter === f
                ? "border-foreground bg-foreground text-white"
                : "border-foreground/15 hover:border-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-lg text-foreground/60">No projects in this category yet.</p>
      ) : (
        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
          <div className="flex flex-col gap-12 md:gap-16">{left.map(card)}</div>
          <div className="flex flex-col gap-12 md:mt-28 md:gap-16">{right.map(card)}</div>
        </div>
      )}
    </>
  );
}
