import type { Metadata } from "next";
import { ProtectedContact } from "@/components/protected-contact";
import { Container, PageHero } from "@/components/ui";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Maak vrijblijvend kennis met een ondernemerscoach van Energiek Ondernemen.",
};

export default function ContactPage() {
  const reveal = "mt-2 inline-block text-left font-display text-xl font-bold text-brand-700 hover:underline";
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Laten we kennismaken"
        intro="Het moet klikken tussen jou en je coach. Daarom begint alles met een vrijblijvend gesprek. Laat een bericht achter, dan nemen we binnen twee werkdagen contact met je op."
      />
      <Container className="grid gap-8 py-16 sm:py-24 lg:grid-cols-[1.6fr_1fr]">
        <ContactForm />
        <aside className="space-y-5">
          <div className="rounded-3xl border border-line bg-white p-6">
            <p className="text-sm font-semibold text-brand-600">Liever bellen?</p>
            <ProtectedContact id="telefoon" kind="phone" label="Toon telefoonnummer" className={reveal} />
            <p className="mt-2 text-sm text-ink-soft">Direct even sparren over jouw situatie.</p>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6">
            <p className="text-sm font-semibold text-brand-600">Of zelf mailen?</p>
            <ProtectedContact id="email" kind="email" label="Toon e-mailadres" className={`${reveal} break-all`} />
          </div>
          <div className="rounded-3xl bg-brand-900 p-6 text-white">
            <p className="text-sm font-semibold text-sun-300">Wat kun je verwachten?</p>
            <ol className="mt-4 space-y-2 text-brand-100">
              <li>1. Een kennismakingsgesprek</li>
              <li>2. Een concreet plan van aanpak en begroting</li>
              <li>3. Coaching door een ervaren ondernemer</li>
            </ol>
          </div>
          <p className="text-xs text-ink-soft">
            Telefoonnummers en e-mailadressen verschijnen pas na een klik. Zo houden we spam buiten de deur, zonder cookies of
            tracking.
          </p>
        </aside>
      </Container>
    </>
  );
}
