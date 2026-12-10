import Link from "next/link";
import { CtaBand } from "@/components/cta";
import { ThemeIcon } from "@/components/icons";
import { Process } from "@/components/process";
import { Photo } from "@/components/photo";
import { Quote } from "@/components/quote";
import { ArrowRight, Button, Check, Container, Eyebrow, SectionHeading } from "@/components/ui";
import { instruments, stats, testimonials, themes } from "@/lib/site";
import { team } from "@/lib/team";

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
      <Team />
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
            <Button href="/instrumenten" variant="ghost">
              Zo werkt de aanpak
            </Button>
          </div>
        </div>
        <HeroVisual />
      </Container>
    </section>
  );
}

/** Foto van een ondernemer, met een voorbeeld van het ondernemersprofiel erover (geen echte uitslag). */
function HeroVisual() {
  const styles = [
    { name: "Pionier", value: 82, color: "bg-brand-600" },
    { name: "Verbinder", value: 58, color: "bg-brand-500" },
    { name: "Organisator", value: 41, color: "bg-sun-500" },
    { name: "Vakspecialist", value: 67, color: "bg-sun-400" },
  ];
  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-sun-300/50 to-brand-200/60 blur-2xl" />
      <Photo
        src="/images/ondernemer1.jpg"
        alt="Ondernemer kijkt vastberaden in de camera"
        width={950}
        height={559}
        priority
        sizes="(min-width: 1024px) 40vw, 100vw"
        className="aspect-[4/5] w-full rounded-3xl object-[30%_center] shadow-xl shadow-brand-900/10 sm:aspect-[4/3] lg:aspect-[4/5]"
      />
      <div aria-hidden className="absolute -bottom-6 -left-4 w-64 rounded-2xl bg-white p-5 shadow-xl shadow-brand-900/10 sm:-left-8">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">Voorbeeld</p>
        <p className="font-display text-lg font-bold">Jouw ondernemersprofiel</p>
        <div className="mt-3 space-y-2.5">
          {styles.map((s) => (
            <div key={s.name}>
              <p className="mb-1 text-xs font-semibold">{s.name}</p>
              <div className="h-2 rounded-full bg-paper">
                <div className={`h-2 rounded-full ${s.color}`} style={{ width: `${s.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="absolute -right-3 top-6 hidden items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg sm:flex">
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
              Natuurlijk, je bent ondernemer geworden omdat je gelooft in je kwaliteiten, kansen ziet en je eigen plan
              wilt trekken. En het geeft enorm veel voldoening als de zaken goed gaan. Maar de realiteit bestaat niet
              alleen uit ups. Als ondernemer los je het liefst je eigen problemen op. Wat doe je als de signalen op oranje
              blijven staan, of als je helemaal vastzit? Stug doorgaan, of net als andere slimme ondernemers tijdig aan de
              bel trekken?
            </p>
            <p>
              Wij zijn een landelijk netwerk van ervaren ondernemerscoaches, gespecialiseerd in het begeleiden van
              ondernemers die in een dip zitten of (gedeeltelijk) arbeidsongeschikt zijn. We werken volgens een beproefde
              aanpak, waarbij jouw vraag en jouw kwaliteiten als ondernemer centraal staan.
            </p>
            <p>
              Of het nu gaat om het terugvinden van je energie en werkplezier, groei in goede banen leiden, privé en
              werk beter in balans brengen, weer de baas worden over je eigen agenda of het aanscherpen van je focus en
              strategie: wij helpen je verder. We zijn er trots op dat we inmiddels meer dan 5.000 ondernemers weer op de
              rit hebben geholpen.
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
            Om erger te voorkomen zijn zij vaak bereid onze coaching al in een vroeg stadium in te schakelen. Dat maar
            liefst 86% van alle ondernemers met onze coaching de eigen doelen realiseert, spreekt ook hen erg aan.
          </p>
        </div>
      </Container>
    </section>
  );
}

function Team() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Kernteam"
            title="Coaches die zelf ondernemer zijn"
            intro="Ervaren ondernemers die de pieken en dalen van dichtbij kennen, met specialisten in financiën en bedrijfsoverdracht."
          />
          <Link href="/kernteam" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900">
            Maak kennis met het team <ArrowRight />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <Link key={m.slug} href={`/kernteam#${m.slug}`} className="group">
              <Photo
                src={m.photo}
                alt={`Portret van ${m.name}`}
                width={600}
                height={600}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="w-full rounded-3xl transition group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-brand-900/10"
              />
              <p className="mt-4 text-lg font-bold">{m.name}</p>
              <p className="text-sm text-ink-soft">{m.role}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
