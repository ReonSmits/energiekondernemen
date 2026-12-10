import type { Metadata } from "next";
import { ProtectedContact } from "@/components/protected-contact";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookieverklaring",
  description: "Energiek Ondernemen gebruikt alleen cookies die nodig zijn om de website te laten werken. Geen tracking, geen advertenties.",
};

const cookies = [
  {
    naam: "eo_session",
    doel: "Houdt je ingelogd in je persoonlijke omgeving of de coachomgeving. Zonder dit cookie kun je niet inloggen.",
    wanneer: "Alleen als je inlogt.",
    bewaren: "30 dagen, of tot je uitlogt.",
  },
  {
    naam: "eo_profiel",
    doel: "Onthoudt dat je het juiste wachtwoord hebt ingevuld voor een gedeeld profiel, zodat je het niet bij elke klik opnieuw hoeft in te vullen. Werkt alleen voor die ene link.",
    wanneer: "Alleen als je een gedeeld profiel opent.",
    bewaren: "12 uur.",
  },
];

export default function CookiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Cookieverklaring"
        intro="Kort gezegd: we gebruiken alleen cookies die nodig zijn om in te loggen. Geen tracking, geen advertenties, geen cookiemuur."
      />
      <Container className="max-w-4xl py-16">
        <div className="space-y-12 text-ink-soft [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink">
          <section>
            <h2>Wat zijn cookies?</h2>
            <p>
              Een cookie is een klein bestand dat een website op je computer of telefoon bewaart. Een website kan daarmee bijvoorbeeld onthouden dat
              je bent ingelogd. Andere websites gebruiken cookies ook om je te volgen of advertenties te tonen. Dat doen wij niet.
            </p>
          </section>

          <section>
            <h2>Welke cookies gebruiken we?</h2>
            <p>Alleen functionele cookies van onze eigen website:</p>
            <div className="mt-4 space-y-3">
              {cookies.map((c) => (
                <dl key={c.naam} className="grid gap-x-6 gap-y-2 rounded-2xl bg-white p-5 text-sm ring-1 ring-line sm:grid-cols-[8rem_1fr]">
                  <dt className="font-semibold text-ink">Naam</dt>
                  <dd className="font-mono">{c.naam}</dd>
                  <dt className="font-semibold text-ink">Doel</dt>
                  <dd>{c.doel}</dd>
                  <dt className="font-semibold text-ink">Wanneer</dt>
                  <dd>{c.wanneer}</dd>
                  <dt className="font-semibold text-ink">Bewaartermijn</dt>
                  <dd>{c.bewaren}</dd>
                </dl>
              ))}
            </div>
            <p className="mt-4">
              Deze cookies zijn nodig om de dienst te leveren waar je zelf om vraagt. Daarvoor is volgens de Telecommunicatiewet geen toestemming
              nodig, en daarom zie je bij ons geen cookiemelding. De cookies kunnen niet door JavaScript worden gelezen en worden alleen via een
              beveiligde verbinding verstuurd.
            </p>
          </section>

          <section>
            <h2>Wat we niet gebruiken</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Geen analytische cookies of bezoekersstatistieken, zoals Google Analytics.</li>
              <li>Geen tracking- of advertentiecookies, en geen pixels van sociale media.</li>
              <li>Geen ingesloten video&apos;s, kaarten of lettertypen van andere partijen. Alles komt van onze eigen server.</li>
            </ul>
            <p className="mt-3">Gaan we daar ooit iets in veranderen, dan vragen we eerst je toestemming en passen we deze verklaring aan.</p>
          </section>

          <section>
            <h2>Cookies verwijderen</h2>
            <p>
              Je kunt cookies altijd verwijderen in de instellingen van je browser. Verwijder je het inlogcookie, dan ben je uitgelogd en vraag je
              een nieuwe inloglink aan.
            </p>
          </section>

          <section>
            <h2>Vragen?</h2>
            <p>
              Lees de <Link href="/privacy" className="text-brand-700 underline">privacyverklaring</Link>, gebruik het{" "}
              <Link href="/contact" className="text-brand-700 underline">contactformulier</Link> of mail ons (
              <ProtectedContact id="email" kind="email" className="text-brand-700 underline" />
              ).
            </p>
          </section>
        </div>
      </Container>
    </>
  );
}
