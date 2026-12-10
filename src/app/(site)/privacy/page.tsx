import type { Metadata } from "next";
import { ProtectedContact } from "@/components/protected-contact";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacyverklaring",
  description: "Hoe Energiek Ondernemen omgaat met je persoonsgegevens, en welke rechten je hebt.",
};

const { legal } = site;

type Row = { wat: ReactNode; doel: ReactNode; grondslag: ReactNode; bewaren: ReactNode };

const verwerkingen: { titel: string; voor: string; rows: Row[] }[] = [
  {
    titel: "Je bezoekt de website",
    voor: "Iedereen die de website bekijkt.",
    rows: [
      {
        wat: "Technische gegevens van je verzoek, zoals IP-adres, tijdstip en browser, in de logbestanden van de server.",
        doel: "De website laten werken, storingen oplossen en misbruik tegengaan.",
        grondslag: "Gerechtvaardigd belang (art. 6 lid 1 onder f AVG): een veilige, werkende website.",
        bewaren: "Maximaal 30 dagen.",
      },
    ],
  },
  {
    titel: "Je neemt contact met ons op",
    voor: "Iedereen die ons mailt, belt of het contactformulier gebruikt.",
    rows: [
      {
        wat: "Je naam, e-mailadres, en als je die invult je telefoonnummer en bedrijfsnaam, en wat je ons vertelt. Het formulier slaan we niet op in de database: het komt als e-mail binnen in onze mailbox.",
        doel: "Je vraag beantwoorden en een kennismaking plannen.",
        grondslag: "Gerechtvaardigd belang, of het voorbereiden van een overeenkomst met jou (art. 6 lid 1 onder b en f).",
        bewaren: "Tot je vraag is afgehandeld, en maximaal een jaar als er geen traject volgt.",
      },
    ],
  },
  {
    titel: "Je hebt een account en volgt een traject",
    voor: "Ondernemers met een persoonlijke omgeving.",
    rows: [
      {
        wat: "Je naam, e-mailadres, je rol en wanneer je inlogt.",
        doel: "Je account beheren en je veilig laten inloggen met een inloglink.",
        grondslag: "Uitvoering van de overeenkomst (art. 6 lid 1 onder b).",
        bewaren:
          "Zolang je account bestaat. Na afloop van je traject verwijderen we het uiterlijk binnen twee jaar, of eerder als je daarom vraagt of het zelf verwijdert.",
      },
      {
        wat: "Je antwoorden en teksten: intake, ondernemersstijl, QuickScan, levenswiel, kernwaarden, ikigai, drieluik, doelen, plan, verhaal, je actieplan en het advies dat daaruit volgt.",
        doel: "Je coachtraject uitvoeren en je persoonlijke profiel en advies maken.",
        grondslag: "Uitvoering van de overeenkomst.",
        bewaren: "Zolang je account bestaat.",
      },
      {
        wat: "Berichten en notities van je coach, en een logboek van wie je gegevens heeft ingezien.",
        doel: "Samenwerken met je coach, en controleren dat alleen bevoegde mensen je gegevens zien.",
        grondslag: "Uitvoering van de overeenkomst en gerechtvaardigd belang (beveiliging).",
        bewaren: "Zolang je account bestaat. Na verwijdering blijft alleen een logregel zonder naam of inhoud bewaard dat het account is verwijderd.",
      },
    ],
  },
  {
    titel: "Gezondheidsgegevens",
    voor: "Ondernemers die aangeven dat ze werken aan herstel na (gedeeltelijke) arbeidsongeschiktheid.",
    rows: [
      {
        wat: "Het gegeven dat je werkt aan herstel na arbeidsongeschiktheid. Dit is een bijzonder persoonsgegeven.",
        doel: "Je traject afstemmen op je herstel.",
        grondslag: "Je uitdrukkelijke toestemming (art. 9 lid 2 onder a AVG). Zonder toestemming kun je dit niet invullen.",
        bewaren:
          "Tot je je toestemming intrekt of je account verwijdert. Intrekken kan in je omgeving onder Privacy en gegevens; het gegeven wordt dan direct gewist.",
      },
    ],
  },
  {
    titel: "360° feedback",
    voor: "Mensen die een ondernemer uitnodigt om feedback te geven.",
    rows: [
      {
        wat: "De naam en het e-mailadres die de ondernemer invult, je relatie tot de ondernemer, je antwoorden en, als je die invult, je antwoorden op de twee open vragen.",
        doel: "Je uitnodigen voor de vragenlijst en de ondernemer een spiegel geven van hoe anderen hem of haar zien.",
        grondslag: "Gerechtvaardigd belang van de ondernemer bij feedback (voor de uitnodiging). Je antwoorden geef je vrijwillig.",
        bewaren:
          "Zolang je nog niet hebt ingevuld, krijg je na een en na twee weken een herinnering. Je e-mailadres wordt gewist zodra je de vragenlijst hebt ingevuld, of zodra de uitnodiging verloopt. Je antwoorden blijven bewaard zolang het account van de ondernemer bestaat, en zijn alleen zichtbaar als gemiddelde van minimaal drie mensen. Je open antwoorden ziet alleen de ondernemer, zonder je naam en pas als minimaal drie mensen hebben gereageerd.",
      },
    ],
  },
  {
    titel: "Reflecties en gebruik na je traject",
    voor: "Ondernemers die hun omgeving gebruiken voor reflectie, ook na hun traject.",
    rows: [
      {
        wat: "Je reflecties: cijfers voor energie en balans, hoe je doelen ervoor staan en wat je erbij schrijft, met de terugkoppeling erop. Of je een maandelijkse herinnering wilt. Als je een gesprek aanvraagt, krijgt je coach een mail met alleen wat je er zelf bij schrijft.",
        doel: "Je helpen terug en vooruit te kijken en je groei zichtbaar te maken.",
        grondslag: "De overeenkomst met jou over het gebruik van je omgeving.",
        bewaren:
          "Zolang je account bestaat; je kunt elke reflectie zelf verwijderen. Na afronding van je traject kan je coach blijven meekijken, zodat jullie contact kunnen houden. Dat kun je altijd zelf uitzetten, en weer aanzetten.",
      },
    ],
  },
  {
    titel: "De digitale coach",
    voor: "Ondernemers die de digitale coach gebruiken.",
    rows: [
      {
        wat: "Je berichten en wat je in de schrijfhulp intikt, je voornaam, de uitkomsten van je analyse, doelen en actieplan, en je reflecties voor een persoonlijke terugkoppeling en, als je daarom vraagt, persoonlijke teksten voor je profielpagina. Gebruikt je coach de schrijfhulp voor een advies of bericht aan jou, dan gaan deze gegevens ook mee. Niet: je e-mailadres, gezondheidsgegevens, het privédeel van je drieluik of berichten van je coach.",
        doel: "Je persoonlijk laten coachen door een AI-assistent.",
        grondslag: "Je toestemming (art. 6 lid 1 onder a). Je geeft die apart, en kunt hem altijd intrekken.",
        bewaren: "Je gesprek staat versleuteld bij ons tot je je toestemming intrekt, een nieuw gesprek begint of je account verwijdert.",
      },
    ],
  },
  {
    titel: "Je deelt je profielpagina",
    voor: "Ondernemers die hun profiel delen, en mensen die een gedeeld profiel bekijken.",
    rows: [
      {
        wat: "De onderdelen van je profiel die je zelf kiest. Van bezoekers: alleen het moment waarop het profiel is geopend en hoe vaak een verkeerd wachtwoord is ingevuld. Geen namen of IP-adressen.",
        doel: "Je profiel laten zien aan wie jij wilt, en de link beveiligen.",
        grondslag: "Je toestemming: je zet delen zelf aan en uit. Voor de beveiliging: gerechtvaardigd belang.",
        bewaren: "Tot je delen stopt of je account verwijdert. Een verlopen link wordt na 30 dagen verwijderd.",
      },
    ],
  },
];

export default function PrivacyStatement() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Privacyverklaring"
        intro={`Versie ${legal.privacyVersion}, bijgewerkt op ${legal.privacyDate}. Zo gaan wij om met je persoonsgegevens.`}
      />
      <Container className="max-w-4xl py-16">
        <div className="space-y-12 text-ink-soft [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink">
          <section>
            <h2>In het kort</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>We gebruiken je gegevens alleen voor je coachtraject. Nooit voor reclame, en we verkopen ze niet.</li>
              <li>Je antwoorden en teksten staan versleuteld opgeslagen. Alleen jij en je eigen coach kunnen ze inzien.</li>
              <li>Gezondheidsgegevens en de digitale coach gebruiken we alleen met je aparte toestemming.</li>
              <li>De website gebruikt geen tracking- of advertentiecookies en geen diensten van Google of sociale media.</li>
              <li>Je kunt je gegevens zelf inzien, downloaden en verwijderen in je persoonlijke omgeving.</li>
            </ul>
          </section>

          <section>
            <h2>Wie zijn wij?</h2>
            <p>
              {legal.entity} is verantwoordelijk voor de verwerking van je persoonsgegevens (verwerkingsverantwoordelijke in de zin van de
              Algemene verordening gegevensbescherming, AVG).
            </p>
            <dl className="mt-4 grid gap-2 rounded-2xl bg-white p-5 ring-1 ring-line sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold text-ink">Naam</dt>
              <dd>{legal.entity}</dd>
              {legal.address && (
                <>
                  <dt className="font-semibold text-ink">Adres</dt>
                  <dd>{legal.address}</dd>
                </>
              )}
              {legal.kvk && (
                <>
                  <dt className="font-semibold text-ink">KvK-nummer</dt>
                  <dd>{legal.kvk}</dd>
                </>
              )}
              <dt className="font-semibold text-ink">E-mail</dt>
              <dd>
                <ProtectedContact id="email" kind="email" className="text-brand-700 underline" />
              </dd>
              <dt className="font-semibold text-ink">Telefoon</dt>
              <dd>
                <ProtectedContact id="telefoon" kind="phone" className="text-brand-700 underline" />
              </dd>
            </dl>
            <p className="mt-4">
              Onze ondernemerscoaches werken onder onze verantwoordelijkheid en hebben een geheimhoudingsplicht. Een coach ziet alleen de gegevens
              van de ondernemers die hij of zij zelf begeleidt.
            </p>
          </section>

          <section>
            <h2>Welke gegevens, waarvoor en hoe lang?</h2>
            <p>Per situatie zie je welke gegevens we verwerken, met welk doel, op welke wettelijke grondslag en hoe lang we ze bewaren.</p>
            <div className="mt-6 space-y-8">
              {verwerkingen.map((v) => (
                <div key={v.titel}>
                  <h3>{v.titel}</h3>
                  <p className="text-sm">{v.voor}</p>
                  <div className="mt-3 space-y-3">
                    {v.rows.map((r, i) => (
                      <dl key={i} className="grid gap-x-6 gap-y-2 rounded-2xl bg-white p-5 text-sm ring-1 ring-line sm:grid-cols-[8rem_1fr]">
                        <dt className="font-semibold text-ink">Gegevens</dt>
                        <dd>{r.wat}</dd>
                        <dt className="font-semibold text-ink">Doel</dt>
                        <dd>{r.doel}</dd>
                        <dt className="font-semibold text-ink">Grondslag</dt>
                        <dd>{r.grondslag}</dd>
                        <dt className="font-semibold text-ink">Bewaren</dt>
                        <dd>{r.bewaren}</dd>
                      </dl>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2>Met wie delen we gegevens?</h2>
            <p>We delen je gegevens alleen als dat nodig is voor je traject, als jij daarvoor kiest, of als de wet ons daartoe verplicht.</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink">Hosting:</strong> de website en je persoonlijke omgeving draaien op {legal.hosting}.
              </li>
              <li>
                <strong className="text-ink">E-mail:</strong> inloglinks, uitnodigingen en berichten versturen we via een e-mailprovider. Die
                ontvangt alleen het e-mailadres en de inhoud van het bericht.
              </li>
              <li>
                <strong className="text-ink">Anthropic</strong> (alleen als je de digitale coach gebruikt): levert het taalmodel Claude. Anthropic
                verwerkt de gegevens als verwerker, gebruikt ze niet om modellen te trainen en bewaart ze maar korte tijd. Anthropic kan gegevens in
                de Verenigde Staten verwerken. Daarvoor gelden passende waarborgen, zoals de standaardcontractbepalingen van de Europese Commissie.
              </li>
              <li>
                <strong className="text-ink">Je verzekeraar of opdrachtgever:</strong> betaalt een verzekeraar of een andere partij voor je traject,
                dan spreken we vooraf met je af welke informatie we delen. Gegevens uit je persoonlijke omgeving delen we niet zonder jouw
                toestemming.
              </li>
              <li>
                <strong className="text-ink">Mensen met wie jij je profiel deelt:</strong> alleen als je zelf een deellink maakt, en alleen de
                onderdelen die je kiest.
              </li>
            </ul>
            <p className="mt-3">Met partijen die gegevens voor ons verwerken, sluiten we een verwerkersovereenkomst.</p>
          </section>

          <section>
            <h2>Advies op basis van je antwoorden</h2>
            <p>
              Je persoonlijke profiel en advies worden automatisch berekend uit je antwoorden. Dit advies is een hulpmiddel voor jou en je coach. Er
              worden geen besluiten mee genomen die rechtsgevolgen voor je hebben of je in aanmerkelijke mate treffen. Je bespreekt de uitkomsten
              altijd met je coach.
            </p>
          </section>

          <section>
            <h2>Hoe beveiligen we je gegevens?</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Alle verbindingen zijn versleuteld (HTTPS).</li>
              <li>Je antwoorden, teksten, notities en gesprekken staan versleuteld in de database (AES-256).</li>
              <li>Je logt in met een persoonlijke inloglink die 30 minuten geldig is en één keer werkt. Er zijn geen wachtwoorden die kunnen uitlekken.</li>
              <li>Alleen jij en je eigen coach hebben toegang. Elke inzage door een coach wordt vastgelegd.</li>
              <li>Een gedeeld profiel is afgeschermd met een wachtwoord dat jij kiest. Na vijf verkeerde pogingen wordt de link tijdelijk geblokkeerd.</li>
              <li>We maken regelmatig een back-up, zodat je gegevens niet verloren gaan.</li>
            </ul>
            <p className="mt-3">
              Gaat er toch iets mis met je gegevens (een datalek), dan melden we dat zo nodig binnen 72 uur bij de Autoriteit Persoonsgegevens en
              informeren we jou als het lek gevolgen voor je kan hebben.
            </p>
          </section>

          <section>
            <h2>Jouw rechten</h2>
            <p>Je hebt de volgende rechten. Veel ervan regel je zelf in je persoonlijke omgeving, onder Privacy en gegevens.</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink">Inzage en overdraagbaarheid:</strong> download al je gegevens in één bestand, inclusief het logboek van
                wie ze heeft ingezien.
              </li>
              <li>
                <strong className="text-ink">Rectificatie:</strong> pas je antwoorden en teksten zelf aan, of vraag ons iets te corrigeren.
              </li>
              <li>
                <strong className="text-ink">Verwijdering:</strong> verwijder je account en al je gegevens in één keer.
              </li>
              <li>
                <strong className="text-ink">Toestemming intrekken:</strong> voor gezondheidsgegevens, de digitale coach en het delen van je profiel,
                op elk moment. Wat we daarvoor deden, blijft rechtmatig.
              </li>
              <li>
                <strong className="text-ink">Beperking en bezwaar:</strong> vraag ons het gebruik van je gegevens te beperken, of maak bezwaar tegen
                een verwerking op grond van gerechtvaardigd belang.
              </li>
            </ul>
            <p className="mt-3">
              Voor verzoeken die je niet zelf kunt regelen, mail je naar ons (
              <ProtectedContact id="email" kind="email" className="text-brand-700 underline" />
              ) of gebruik je het <Link href="/contact" className="text-brand-700 underline">contactformulier</Link>. We reageren binnen een maand. Om te voorkomen dat iemand anders jouw gegevens opvraagt, kunnen we je vragen je identiteit te
              bevestigen, bijvoorbeeld door te mailen vanaf het adres waarmee je inlogt.
            </p>
          </section>

          <section>
            <h2>Een klacht?</h2>
            <p>
              Ben je niet tevreden over hoe we met je gegevens omgaan, laat het ons dan eerst weten. Je hebt ook het recht een klacht in te dienen bij
              de Autoriteit Persoonsgegevens, via{" "}
              <a href="https://www.autoriteitpersoonsgegevens.nl" className="text-brand-700 underline" rel="noopener noreferrer">
                autoriteitpersoonsgegevens.nl
              </a>
              .
            </p>
          </section>

          <section>
            <h2>Cookies</h2>
            <p>
              We gebruiken alleen cookies die nodig zijn om in te loggen en om een gedeeld profiel te kunnen bekijken. Geen tracking, geen
              advertenties. Lees meer in de{" "}
              <Link href="/cookies" className="text-brand-700 underline">
                cookieverklaring
              </Link>
              .
            </p>
          </section>

          <section>
            <h2>Wijzigingen</h2>
            <p>
              We passen deze verklaring aan als onze werkwijze of de wet verandert. Bovenaan staan de versie en de datum. Bij belangrijke
              wijzigingen laten we het je weten in je persoonlijke omgeving of per e-mail.
            </p>
          </section>
        </div>
      </Container>
    </>
  );
}
