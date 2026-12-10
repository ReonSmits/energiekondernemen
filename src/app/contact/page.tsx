import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Neem contact op met Energiek Ondernemen voor een vrijblijvende kennismaking.",
};

export default function ContactPage() {
  const { contact } = site;
  const subject = encodeURIComponent("Kennismaking Energiek Ondernemen");
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Laten we kennismaken"
        intro="Vertel ons kort over uw bedrijf en uw vraag. We nemen binnen één werkdag contact met u op."
      />
      <Container className="grid gap-6 py-16 sm:py-24 md:grid-cols-2">
        <a
          href={`mailto:${contact.email}?subject=${subject}`}
          className="group rounded-3xl border border-line bg-white p-8 transition hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5"
        >
          <p className="text-sm font-semibold text-brand-600">E-mail</p>
          <p className="mt-2 font-display text-2xl font-bold group-hover:text-brand-700">{contact.email}</p>
          <p className="mt-3 text-ink-soft">Stuur ons een bericht met uw vraag en eventueel uw jaarverbruik.</p>
        </a>
        {contact.phone ? (
          <a
            href={`tel:${contact.phone.replace(/\s/g, "")}`}
            className="group rounded-3xl border border-line bg-white p-8 transition hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5"
          >
            <p className="text-sm font-semibold text-brand-600">Telefoon</p>
            <p className="mt-2 font-display text-2xl font-bold group-hover:text-brand-700">{contact.phone}</p>
            <p className="mt-3 text-ink-soft">Bereikbaar op werkdagen.</p>
          </a>
        ) : (
          <div className="rounded-3xl bg-brand-900 p-8 text-white">
            <p className="text-sm font-semibold text-volt-300">Wat kunt u verwachten?</p>
            <ul className="mt-4 space-y-2 text-brand-100">
              <li>1. Een kort gesprek over uw situatie</li>
              <li>2. Een eerste inschatting van de kansen</li>
              <li>3. Een voorstel op maat, zonder verplichtingen</li>
            </ul>
          </div>
        )}
      </Container>
    </>
  );
}
