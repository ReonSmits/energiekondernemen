import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Maak vrijblijvend kennis met een ondernemerscoach van Energiek Ondernemen.",
};

export default function ContactPage() {
  const { contact } = site;
  const subject = encodeURIComponent("Kennismaking Energiek Ondernemen");
  const card =
    "group rounded-3xl border border-line bg-white p-8 transition hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5";
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Laten we kennismaken"
        intro="Het moet klikken tussen jou en je coach. Daarom begint alles met een vrijblijvend gesprek."
      />
      <Container className="grid gap-6 py-16 sm:py-24 md:grid-cols-3">
        <a href={`tel:${contact.phoneHref}`} className={card}>
          <p className="text-sm font-semibold text-brand-600">Bellen</p>
          <p className="mt-2 font-display text-2xl font-bold group-hover:text-brand-700">{contact.phone}</p>
          <p className="mt-3 text-ink-soft">Direct even sparren over jouw situatie.</p>
        </a>
        <a href={`mailto:${contact.email}?subject=${subject}`} className={card}>
          <p className="text-sm font-semibold text-brand-600">Mailen</p>
          <p className="mt-2 break-all font-display text-2xl font-bold group-hover:text-brand-700">{contact.email}</p>
          <p className="mt-3 text-ink-soft">Vertel kort waar je tegenaan loopt.</p>
        </a>
        <div className="rounded-3xl bg-brand-900 p-8 text-white">
          <p className="text-sm font-semibold text-sun-300">Wat kun je verwachten?</p>
          <ol className="mt-4 space-y-2 text-brand-100">
            <li>1. Een kennismakingsgesprek</li>
            <li>2. Een concreet plan van aanpak en begroting</li>
            <li>3. Coaching door een ervaren ondernemer</li>
          </ol>
        </div>
      </Container>
    </>
  );
}
