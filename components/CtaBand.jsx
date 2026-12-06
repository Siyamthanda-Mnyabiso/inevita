import Link from "next/link";

export default function CtaBand() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-20 md:px-10 md:pb-32">
      <div className="flex flex-col justify-between gap-10 rounded-[2rem] bg-lime p-8 text-[#121212] md:flex-row md:items-end md:p-20">
        <h2 className="text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[0.95] tracking-tighter">
          Have a brand
          <br />
          to shape?
        </h2>
        <div className="flex max-w-sm flex-col items-start gap-6">
          <p className="text-lg">Tell us where the brand is and where it needs to go. We will take it from there.</p>
          <Link
            href="/contact"
            data-cursor
            className="rounded-full bg-[#121212] px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-white hover:text-[#121212]"
          >
            Request consultation
          </Link>
        </div>
      </div>
    </section>
  );
}
