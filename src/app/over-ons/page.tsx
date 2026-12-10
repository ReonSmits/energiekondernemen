import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Over ons",
  description: "Maak kennis met Energiek Ondernemen.",
};

// TODO: vervang deze concepttekst door het echte verhaal, team en foto's.
export default function OverOnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Over ons"
        title="Energie die ondernemers verder helpt"
        intro="Energiek Ondernemen gelooft dat verduurzamen en goed ondernemen hand in hand gaan."
      />
      <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5 text-lg leading-relaxed text-ink-soft">
          <p>
            Energie is voor veel ondernemers een flinke kostenpost en een steeds complexer onderwerp. Wet- en
            regelgeving verandert, het stroomnet raakt vol en de mogelijkheden om te verduurzamen nemen snel toe.
          </p>
          <p>
            Wij maken dat overzichtelijk. We vertalen data en regels naar concrete keuzes, en helpen u die keuzes
            ook echt te maken. Zo bespaart u kosten, voldoet u aan uw verplichtingen en bouwt u aan een toekomstbestendig
            bedrijf.
          </p>
        </div>
        <aside className="rounded-3xl bg-brand-50 p-8">
          <h2 className="text-xl font-bold">Onze missie</h2>
          <p className="mt-3 text-ink-soft">
            Ieder mkb-bedrijf helpen om slimmer met energie om te gaan: betaalbaar, betrouwbaar en duurzaam.
          </p>
        </aside>
      </Container>
      <CtaBand />
    </>
  );
}
