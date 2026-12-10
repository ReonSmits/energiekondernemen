import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacyverklaring" };

// TODO: laten toetsen door een jurist/FG en aanvullen met KvK-gegevens, adres en hostingpartij.
export default function PrivacyStatement() {
  return (
    <>
      <PageHero eyebrow="Privacy" title="Privacyverklaring" intro="Versie 2026-12. Zo gaan wij om met jouw persoonsgegevens." />
      <Container className="max-w-3xl py-16">
        <div className="space-y-8 text-ink-soft [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink">
          <section>
            <h2>Wie zijn wij?</h2>
            <p>
              {site.name} is verwerkingsverantwoordelijke voor de persoonsgegevens die je via deze website en je persoonlijke
              omgeving met ons deelt. Contact: {site.contact.email}.
            </p>
          </section>
          <section>
            <h2>Welke gegevens verwerken we?</h2>
            <p>
              Je naam en e-mailadres; de antwoorden en teksten die je invult in de analyse (intake, Ondernemersstijl, QuickScan,
              kernwaarden, Persoonlijk Ondernemers Plan); je actieplan en notities van je coach. Alleen met je uitdrukkelijke
              toestemming verwerken we het gegeven dat je werkt aan herstel na arbeidsongeschiktheid (een gezondheidsgegeven).
            </p>
          </section>
          <section>
            <h2>Waarvoor en op welke grond?</h2>
            <p>
              Uitsluitend voor het uitvoeren van je coachtraject en het opstellen van je persoonlijke profiel en advies. Grondslag is
              de uitvoering van de overeenkomst en, voor gezondheidsgegevens, je uitdrukkelijke toestemming. Je kunt toestemming
              altijd intrekken.
            </p>
          </section>
          <section>
            <h2>360° feedback</h2>
            <p>
              Mensen die je uitnodigt, ontvangen een e-mail met een persoonlijke link. Hun antwoorden worden alleen als gemiddelde van
              minimaal drie personen getoond. Het e-mailadres van een feedbackgever wordt gewist zodra de vragenlijst is ingevuld.
            </p>
          </section>
          <section>
            <h2>Beveiliging en bewaartermijn</h2>
            <p>
              Gegevens worden versleuteld opgeslagen op servers binnen de Europese Unie. Alleen jij en je eigen coach hebben toegang;
              inzage door een coach wordt gelogd. We bewaren je gegevens zolang je traject loopt en maximaal twee jaar daarna, tenzij
              je eerder om verwijdering vraagt.
            </p>
          </section>
          <section>
            <h2>Jouw rechten</h2>
            <p>
              Je kunt je gegevens in je persoonlijke omgeving inzien, downloaden en verwijderen. Voor andere verzoeken, of een klacht,
              neem je contact op via {site.contact.email}. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.
            </p>
          </section>
        </div>
      </Container>
    </>
  );
}
