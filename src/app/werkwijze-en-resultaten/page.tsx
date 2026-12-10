import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Process } from "@/components/process";
import { Quote } from "@/components/quote";
import { Container, PageHero, SectionHeading } from "@/components/ui";
import { site, stats, testimonials } from "@/lib/site";

export const metadata: Metadata = {
  title: "Werkwijze en resultaten",
  description: "Een beproefde aanpak met ervaren ondernemerscoaches. Ruim 80% van de ondernemers gaat weer aan de slag.",
};

export default function WerkwijzePage() {
  return (
    <>
      <PageHero
        eyebrow="Werkwijze en resultaten"
        title="Samen werken aan succesvol ondernemen"
        intro="Al onze ondernemerscoaches zijn zelf ook ondernemer. Ze weten uit ervaring wat er op je af komt."
      />
      <Process />
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Resultaten" title="Aantoonbaar weer op de rit" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {stats.map((s) => (
              <div key={s.value} className="rounded-3xl border border-line bg-white p-8">
                <p className="font-display text-5xl font-extrabold text-brand-600">{s.value}</p>
                <p className="mt-2 text-ink-soft">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {testimonials.map((t) => (
              <Quote key={t} text={t} />
            ))}
          </div>
          <div className="mt-14 rounded-3xl bg-brand-50 p-8 sm:p-10">
            <h2 className="text-2xl font-bold">Je eigen online werkomgeving</h2>
            <p className="mt-3 max-w-3xl text-ink-soft">
              Via de portal sta je direct in contact met jouw ondernemerscoach en onze specialisten, zodat je snel
              antwoord krijgt op je vragen. Ook vind je er je profiel, kernwaarden, werkdocument en plan.
            </p>
            <a href={site.portalUrl} className="mt-5 inline-flex font-semibold text-brand-700 hover:text-brand-900">
              Naar de portal →
            </a>
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
