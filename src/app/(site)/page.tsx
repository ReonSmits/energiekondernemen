import Link from "next/link";
import { CtaBand } from "@/components/cta";
import { ThemeIcon } from "@/components/icons";
import { Process } from "@/components/process";
import { Quote } from "@/components/quote";
import { ArrowRight, Button, Check, Container, Eyebrow, SectionHeading } from "@/components/ui";
import { instruments, stats, testimonials, themes } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Intro />
      <Themes />
      <Instruments />
      <Process />
      <Insurers />
      <CtaBand />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(55rem_30rem_at_85%_-10%,var(--color-brand-100),transparent)]"
      />
      <Container className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500" />
            Landelijk netwerk van ervaren ondernemerscoaches
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Iedere ondernemer krijgt een keer een flinke dip.{" "}
            <span className="bg-gradient-to-r from-sun-500 via-brand-500 to-brand-700 bg-clip-text text-transparent">
              Hoe ga jij daarmee om?
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Lange werkdagen, stress, gedoe met groei en personeel, financiële zorgen. De vraag is niet óf je een keer
            vastloopt, maar hóe je ermee omgaat. Wij helpen je weer op de rit, met energie en plezier in ondernemen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">
              Maak vrijblijvend kennis <ArrowRight />
            </Button>
            <Button href="/registreren" variant="ghost">
              Start je analyse
            </Button>
          </div>
        </div>
        <HeroVisual />
      </Container>
    </section>
  );
}

/** Illustratie van de vier ondernemersdenkstijlen; geen echte uitslag. */
function HeroVisual() {
  const styles = [
    { name: "Pionier", value: 82, color: "bg-brand-600" },
    { name: "Verbinder", value: 58, color: "bg-brand-500" },
    { name: "Organisator", value: 41, color: "bg-sun-500" },
    { name: "Vakspecialist", value: 67, color: "bg-sun-400" },
  ];
  return (
    <div className="relative" aria-hidden>
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-sun-300/50 to-brand-200/60 blur-2xl" />
      <div className="rounded-3xl border border-line bg-white p-7 shadow-xl shadow-brand-900/5">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">Voorbeeld</p>
        <p className="font-display text-2xl font-bold">Jouw ondernemersprofiel</p>
        <div className="mt-7 space-y-5">
          {styles.map((s) => (
            <div key={s.name}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-semibold">{s.name}</span>
              </div>
              <div className="h-3 rounded-full bg-paper">
                <div className={`h-3 rounded-full ${s.color}`} style={{ width: `${s.value}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-7 rounded-2xl bg-brand-50 p-4 text-sm text-brand-800">
          Je krijgt energie van nieuwe initiatieven. Ruimte voor structuur? Daar helpt een goede rolverdeling.
        </div>
      </div>
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg sm:flex">
        <span className="grid size-9 place-items-center rounded-xl bg-sun-400 text-ink">🧭</span>
        <div className="text-sm">
          <p className="font-semibold">Volg jouw innerlijke kompas</p>
          <p className="text-xs text-brand-100/80">Kernwaarden, profiel en plan</p>
        </div>
      </div>
    </div>
  );
}

function Stats() {
  return (
    <section className="border-y border-line bg-white">
      <Container className="grid gap-8 py-12 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.value}>
            <p className="font-display text-4xl font-extrabold text-brand-600">{s.value}</p>
            <p className="mt-1 text-ink-soft">{s.label}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}

function Intro() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <Eyebrow>Weer op de rit</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">Jouw vraag en jouw kwaliteiten staan centraal</h2>
          <div className="mt-5 space-y-4 text-lg text-ink-soft">
            <p>
              Wij zijn een landelijk netwerk van ervaren ondernemerscoaches, gespecialiseerd in het begeleiden van
              ondernemers die in een dip zitten of (gedeeltelijk) arbeidsongeschikt zijn.
            </p>
            <p>
              Of het nu gaat om het terugvinden van je energie en werkplezier, groei in goede banen leiden, privé en
              werk beter in balans brengen, weer de baas worden over je eigen agenda of het aanscherpen van je focus en
              strategie: wij helpen je verder.
            </p>
          </div>
        </div>
        <Quote text={testimonials[0]} />
      </Container>
    </section>
  );
}

function Themes() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Herken je dit?"
            title="Waar loop jij tegenaan?"
            intro="Met een QuickScan krijg je snel zicht op waar het knelt, en wat je eraan kunt doen."
          />
          <Link href="/themas" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900">
            Alle thema&apos;s <ArrowRight />
          </Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {themes.map((t) => (
            <Link
              key={t.slug}
              href={`/themas#${t.slug}`}
              className="group flex gap-5 rounded-3xl border border-line bg-paper p-7 transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white hover:shadow-lg hover:shadow-brand-900/5"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <ThemeIcon name={t.icon} />
              </span>
              <span>
                <h3 className="text-lg font-bold">{t.title}</h3>
                <p className="mt-1.5 text-ink-soft">{t.intro}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  Wat komt daarbij kijken? <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Instruments() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Instrumenten"
          title="Inzicht in jezelf als ondernemer"
          intro="Met instrumenten gebaseerd op wetenschappelijk onderzoek en je eigen online omgeving werk je samen met je coach aan je doelen."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {instruments.map((ins, i) => (
            <Link
              key={ins.slug}
              href={`/instrumenten#${ins.slug}`}
              className={`group rounded-3xl p-7 transition hover:-translate-y-0.5 ${
                i === 0 ? "bg-brand-700 text-white lg:row-span-2" : "border border-line bg-white hover:border-brand-200"
              }`}
            >
              <h3 className="text-xl font-bold">{ins.title}</h3>
              <p className={`mt-2 ${i === 0 ? "text-brand-100" : "text-ink-soft"}`}>{ins.short}</p>
              {i === 0 && (
                <ul className="mt-6 space-y-3">
                  {ins.benefits.map((b) => (
                    <li key={b} className="flex gap-3 text-sm text-brand-50">
                      <Check className="mt-0.5 size-4 shrink-0 text-sun-300" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              <span
                className={`mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${
                  i === 0 ? "text-sun-300" : "text-brand-700"
                }`}
              >
                Meer informatie <ArrowRight />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Insurers() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <Quote text={testimonials[1]} className="order-2 lg:order-1" />
        <div className="order-1 lg:order-2">
          <Eyebrow>Verzekeraars</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">Succesvolle samenwerking met verzekeraars</h2>
          <p className="mt-5 text-lg text-ink-soft">
            We werken al geruime tijd tot volle tevredenheid samen met grote verzekeraars. Zij zien de meerwaarde van
            onze aanpak terug in het hoge percentage ondernemers (ruim 80%) dat na een flinke dip of een periode van
            arbeidsongeschiktheid weer aan de slag gaat.
          </p>
          <p className="mt-4 text-lg text-ink-soft">
            Om erger te voorkomen zijn zij vaak bereid onze coaching al in een vroeg stadium in te schakelen.
          </p>
        </div>
      </Container>
    </section>
  );
}
