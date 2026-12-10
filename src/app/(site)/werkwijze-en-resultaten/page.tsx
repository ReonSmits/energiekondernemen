import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Photo } from "@/components/photo";
import { Process } from "@/components/process";
import { Quote } from "@/components/quote";
import { Screenshot } from "@/components/screenshot";
import { Check, Container, Eyebrow, PageHero, SectionHeading } from "@/components/ui";
import { site, stats, testimonials } from "@/lib/site";

export const metadata: Metadata = {
  title: "Werkwijze en resultaten",
  description: "Maatwerk op basis van een beproefde methode, met ervaren ondernemerscoaches. Ruim 80% van de ondernemers gaat weer aan de slag.",
};

const vraagstukken = [
  "De waan van de dag overheerst. Je wordt geleefd.",
  "Altijd ‘aan’ staan en je werk niet los kunnen laten.",
  "Brandjes blijven blussen en niet meer toekomen aan je kerntaken.",
  "Onvoldoende toekomen aan jezelf, je gezin, familie of vrienden.",
  "Te aardig willen zijn. Geen nee durven zeggen.",
  "Hard werken en toch te weinig verdienen.",
  "Uitgeblust voelen en geen energie meer hebben.",
  "Je huidige werk niet meer leuk vinden. Toe zijn aan een nieuwe uitdaging.",
  "Veel kansen zien, waardoor je door de bomen het bos niet meer ziet.",
  "Door de groei belast worden met taken die je minder liggen.",
  "Niet op één lijn zitten met je compagnon of medeaandeelhouder.",
  "Zorgen hebben over de continuïteit of toekomst van je bedrijf.",
];

const methode = [
  "Je coach komt bij je thuis of op je zaak. De gesprekken zijn altijd 1-op-1, met een vaste coach die zelf ondernemer is.",
  "Jij staat als mens centraal. Jouw persoonlijke blauwdruk bepaalt wat je doet en hoe je het doet. Wij brengen dit in kaart met een wetenschappelijk onderbouwde test van je ondernemersstijl.",
  "Vervolgens kijken we in hoeverre jouw bedrijf past bij jouw persoonlijkheid en wat er nodig is voor een betere match. Dat kan zelfs betekenen dat je het roer omgooit.",
  "Met je kernwaarden ondersteunen we je bij het maken van keuzes in je werk en leven, en bij het aangeven van je grenzen.",
  "Taken en verantwoordelijkheden gaan onder de loep. Hoe voeg jij waarde toe aan je bedrijf? Welke taken kun je delegeren of anders aanpakken?",
  "Je wordt je bewust van je energiebalans en leert energielekken te vermijden.",
  "Waar nodig helpen we je om weer grip te krijgen op je verdienmodel.",
];

const opbrengst = [
  "Je krijgt de regie terug over je bedrijf en je leven.",
  "Je hervindt plezier in je werk.",
  "Je doet vooral waar je energie van krijgt.",
  "Een gezondere balans tussen werk en privé.",
  "Een steviger fundament voor de toekomst van je bedrijf.",
  "Meer tijd en aandacht voor wat jij belangrijk vindt.",
];

const uitkomsten = [
  { pct: 80, label: "Volledig gere-integreerd", color: "bg-[#3b7a1f]" },
  { pct: 7, label: "Gere-integreerd in loondienst", color: "bg-[#24501a]" },
  { pct: 5, label: "Deels, rest arbeidsongeschikt", color: "bg-sun-500" },
  { pct: 7, label: "Traject gestaakt", color: "bg-brand-700" },
  { pct: 1, label: "Bedrijf verkocht", color: "bg-[#1f4fa0]" },
];

export default function WerkwijzePage() {
  return (
    <>
      <PageHero
        eyebrow="Werkwijze en resultaten"
        title="Wij leveren maatwerk op basis van een beproefde methode"
        intro="Al onze ondernemerscoaches zijn zelf ook ondernemer. Ze weten uit ervaring wat er op je af komt."
      />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <Eyebrow>Veel voorkomende vraagstukken</Eyebrow>
            <h2 className="text-3xl font-bold sm:text-4xl">Herken je je in een of meer van deze situaties?</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {vraagstukken.map((v) => (
                <li key={v} className="flex gap-3 rounded-2xl border border-line bg-white p-4 text-ink-soft">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-brand-500" />
                  {v}
                </li>
              ))}
            </ul>
          </div>
          <Photo
            src="/images/ondernemer100.jpg"
            alt="Ondernemer in haar eigen zaak"
            width={640}
            height={428}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="w-full rounded-3xl shadow-xl shadow-brand-900/10"
          />
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <Eyebrow>Onze methode</Eyebrow>
            <h2 className="text-3xl font-bold sm:text-4xl">Zo pakken we het aan</h2>
            <ol className="mt-8 space-y-5">
              {methode.map((m, i) => (
                <li key={m} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{i + 1}</span>
                  <p className="text-lg text-ink-soft">{m}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 rounded-2xl bg-paper p-5 text-ink-soft">
              Indien gewenst zetten we specialisten uit ons netwerk in voor specifieke vraagstukken, zoals waardebepaling, de verkoop
              van een bedrijf of het aangaan van een samenwerking.
            </p>
          </div>
          <div className="rounded-3xl bg-brand-900 p-8 text-white sm:p-10">
            <Eyebrow className="text-sun-300">Dit levert het je op</Eyebrow>
            <ul className="mt-4 space-y-4">
              {opbrengst.map((o) => (
                <li key={o} className="flex gap-3 text-lg text-brand-50">
                  <Check className="mt-1 size-5 shrink-0 text-sun-300" />
                  {o}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-display text-2xl font-bold text-sun-300">Kortom: energieker ondernemen!</p>
            <Quote text={testimonials[2]} className="mt-8 text-ink" />
          </div>
        </Container>
      </section>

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

          <figure className="mt-10 grid gap-8 rounded-3xl border border-line bg-white p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <Photo
              src="/images/resultaten.png"
              alt="Resultaten van 181 ondernemers: 80% volledig gere-integreerd, 7% gere-integreerd in loondienst, 5% deels met de rest arbeidsongeschikt, 7% traject gestaakt, 1% bedrijf verkocht."
              width={859}
              height={498}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="w-full !object-contain"
            />
            <figcaption>
              <p className="font-display text-2xl font-bold">Uitkomsten bij 181 ondernemers</p>
              <ul className="mt-4 space-y-2">
                {uitkomsten.map((u) => (
                  <li key={u.label} className="flex items-center gap-3 text-ink-soft">
                    <span className={`size-3 rounded-full ${u.color}`} />
                    <span className="w-10 font-semibold text-ink">{u.pct}%</span>
                    {u.label}
                  </li>
                ))}
              </ul>
            </figcaption>
          </figure>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {[testimonials[0], testimonials[1], testimonials[3]].map((t) => (
              <Quote key={t} text={t} />
            ))}
          </div>
          <div className="mt-14 grid gap-10 rounded-3xl bg-brand-50 p-8 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Persoonlijk aan tafel, met een online omgeving als steun</h2>
              <p className="mt-3 text-ink-soft">
                De gesprekken met je coach bij jou thuis vormen de kern. Tussen de gesprekken door werk je in je persoonlijke online
                omgeving. Je coach nodigt je daarvoor uit, zet de fasen van de route voor je open en ziet je voortgang. Zo weet je coach
                bij het volgende gesprek precies waar je staat.
              </p>
              <ul className="mt-5 space-y-2 text-ink-soft">
                {[
                  "Drie fasen: analyse, verdieping en plan",
                  "Een vierde fase voor daarna: elke maand reflectie op je doelen",
                  "Je coach schrijft persoonlijk advies voor je",
                  "Een actieplan dat jullie samen bijhouden",
                                  ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-500" />
                    {t}
                  </li>
                ))}
              </ul>
              <a href={site.portalUrl} className="mt-6 inline-flex font-semibold text-brand-700 hover:text-brand-900">
                Al deelnemer? Naar je omgeving →
              </a>
            </div>
            <figure>
              <Screenshot src="/images/portal/coach-deelnemer.webp" alt="Voorbeeld van de coachomgeving: het profiel van een deelnemer, de fasen van de route en de intake" />
              <figcaption className="mt-3 text-xs text-ink-soft">Zo ziet je coach je voortgang. Voorbeeld met verzonnen gegevens.</figcaption>
            </figure>
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
