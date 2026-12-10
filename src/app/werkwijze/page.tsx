import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Process } from "@/components/process";
import { Check, Container, PageHero, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Werkwijze",
  description: "Zo werken we: van kennismaking en energiescan tot uitvoering en monitoring.",
};

const principles = [
  ["Onafhankelijk", "We adviseren in uw belang en vergelijken leveranciers en installateurs objectief."],
  ["Praktisch", "Geen dikke rapporten die in een la verdwijnen, maar maatregelen die u echt uitvoert."],
  ["Meetbaar", "We maken het resultaat zichtbaar, zodat u weet wat iedere maatregel oplevert."],
];

export default function WerkwijzePage() {
  return (
    <>
      <PageHero
        eyebrow="Werkwijze"
        title="Helder, persoonlijk en gericht op resultaat"
        intro="We starten bij uw situatie en werken stap voor stap naar lagere kosten en een duurzamer bedrijf."
      />
      <Process />
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Waar we voor staan" title="Onze uitgangspunten" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {principles.map(([t, d]) => (
              <div key={t} className="rounded-3xl border border-line bg-white p-8">
                <span className="grid size-10 place-items-center rounded-full bg-volt-400">
                  <Check />
                </span>
                <h3 className="mt-5 text-xl font-bold">{t}</h3>
                <p className="mt-2 text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
