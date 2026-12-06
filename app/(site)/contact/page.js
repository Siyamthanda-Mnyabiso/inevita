import ContactForm from "@/components/ContactForm";
import { getServices, getSettings } from "@/lib/content";

export const metadata = {
  title: "Contact | Inevita",
  description: "Book a consultation or send us a message.",
};

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-10";

export default async function ContactPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  return (
    <main className="relative z-10">
      <section className={`${wrap} grid gap-16 pt-36 pb-24 md:pt-48 md:pb-32 lg:grid-cols-2 lg:gap-20`}>
        <div className="flex flex-col gap-10">
          <p className="font-sans text-xs uppercase tracking-widest text-foreground/50">Book a consultation</p>
          <h1 className="text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.92] tracking-tighter">
            Let&apos;s make
            <br />
            <span className="-mx-[0.05em] rounded-[0.12em] bg-lime px-[0.15em] text-[#121212]">it inevitable.</span>
          </h1>
          <p className="max-w-md text-lg text-foreground/70 md:text-xl">
            Tell us a little about the brand and what you have in mind. We will come back to you to set a time.
          </p>
          <a
            href={`mailto:${settings.public_email}`}
            data-cursor
            className="w-fit max-w-full break-all border-b-2 border-lime pb-1 text-xl font-medium md:text-2xl"
          >
            {settings.public_email}
          </a>
        </div>
        <ContactForm services={services.map((s) => s.name)} times={settings.time_options} />
      </section>
    </main>
  );
}
