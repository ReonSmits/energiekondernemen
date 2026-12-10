import type { Metadata } from "next";
import { Button, Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Mijn omgeving",
  robots: { index: false },
};

// Plek voor de toekomstige webapp (klantomgeving).
export default function AppPage() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-24 text-center">
      <div className="max-w-lg">
        <Eyebrow>Mijn omgeving</Eyebrow>
        <h1 className="text-4xl font-bold">Binnenkort beschikbaar</h1>
        <p className="mt-4 text-lg text-ink-soft">
          We bouwen aan een online omgeving waarin u uw verbruik, maatregelen en rapportages overzichtelijk bij elkaar
          ziet.
        </p>
        <Button href="/contact" variant="secondary" className="mt-8">
          Houd mij op de hoogte
        </Button>
      </div>
    </Container>
  );
}
