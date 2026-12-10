import Link from "next/link";
import { CtaBand } from "@/components/cta";
import { Process } from "@/components/process";
import { ServiceIcon } from "@/components/icons";
import { ArrowRight, Button, Check, Container, Eyebrow, SectionHeading } from "@/components/ui";
import { faqs, sectors, services } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Process />
      <Sectors />
      <AppTeaser />
      <Faq />
      <CtaBand />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_-10%,var(--color-brand-100),transparent)]" />
      <Container className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500" />
            Energieadvies voor het mkb
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Minder energiekosten.{" "}
            <span className="relative whitespace-nowrap text-brand-600">
              Meer ruimte
              <svg aria-hidden viewBox="0 0 200 12" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none">
                <path d="M2 9c50-6 140-8 196-3" stroke="var(--color-volt-400)" strokeWidth="5" fill="none" strokeLinecap="round" />
              </svg>
            </span>{" "}
            om te ondernemen.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Wij helpen ondernemers hun energieverbruik inzichtelijk te maken, te verlagen en te verduurzamen. Van
            energiescan en wettelijke verplichtingen tot zonnepanelen, opslag en subsidies.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">
              Plan een gratis kennismaking <ArrowRight />
            </Button>
            <Button href="/diensten" variant="ghost">
              Bekijk onze diensten
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
            {["Onafhankelijk advies", "Persoonlijke begeleiding", "Heldere terugverdientijd"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-4 text-brand-500" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual />
      </Container>
    </section>
  );
}

/** Illustratief dashboard-voorbeeld; geen echte klantdata. */
function HeroVisual() {
  const bars = [62, 70, 58, 74, 66, 52, 47, 44, 40, 38, 35, 33];
  return (
    <div className="relative" aria-hidden>
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-200/60 to-volt-300/40 blur-2xl" />
      <div className="rounded-3xl border border-line bg-white p-6 shadow-xl shadow-brand-900/5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-ink-soft">Energieverbruik per maand</p>
            <p className="font-display text-2xl font-bold">Voorbeeldbedrijf</p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Na maatregelen</span>
        </div>
        <div className="mt-8 flex h-44 items-end gap-2">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${i < 6 ? "bg-line" : "bg-brand-500"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-ink-soft">
          <span>jan</span>
          <span>jun</span>
          <span>dec</span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[
            ["Verbruik", "kWh"],
            ["Piekvermogen", "kW"],
            ["CO₂", "ton"],
          ].map(([label, unit]) => (
            <div key={label} className="rounded-2xl bg-paper px-2 py-3">
              <p className="text-[11px] text-ink-soft">{label}</p>
              <p className="font-display font-bold text-brand-700">↓ {unit}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg sm:flex">
        <span className="grid size-9 place-items-center rounded-xl bg-volt-400 text-ink">⚡</span>
        <div className="text-sm">
          <p className="font-semibold">Inzicht in één oogopslag</p>
          <p className="text-xs text-brand-200">via uw eigen online omgeving</p>
        </div>
      </div>
    </div>
  );
}

function Services() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Diensten"
            title="Alles voor een energieke onderneming"
            intro="Eén aanspreekpunt voor inzicht, besparing, regelgeving en verduurzaming."
          />
          <Link href="/diensten" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900">
            Alle diensten <ArrowRight />
          </Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/diensten#${s.slug}`}
              className="group flex flex-col rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <ServiceIcon name={s.icon} />
              </span>
              <h3 className="mt-6 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 flex-1 text-ink-soft">{s.short}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                Meer informatie <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Sectors() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeading
          eyebrow="Voor wie"
          title="Advies dat past bij uw branche"
          intro="Iedere sector heeft eigen grootverbruikers en kansen. We kennen ze en weten waar we moeten kijken."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {sectors.map((s) => (
            <div key={s.title} className="rounded-2xl border border-line bg-white p-6">
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft">{s.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function AppTeaser() {
  return (
    <section className="pb-8">
      <Container>
        <div className="grid gap-10 rounded-3xl border border-line bg-white p-8 sm:p-12 lg:grid-cols-2 lg:items-center">
          <div>
            <Eyebrow>Binnenkort</Eyebrow>
            <h2 className="text-3xl font-bold sm:text-4xl">Uw energie, altijd inzichtelijk</h2>
            <p className="mt-4 text-lg text-ink-soft">
              In uw eigen online omgeving ziet u straks uw verbruik, de voortgang van maatregelen en uw rapportages
              overzichtelijk bij elkaar.
            </p>
            <ul className="mt-6 space-y-3">
              {["Verbruik en kosten per locatie", "Status van maatregelen en subsidies", "Rapportages en documenten op één plek"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-brand-100 text-brand-700">
                      <Check className="size-4" />
                    </span>
                    {t}
                  </li>
                ),
              )}
            </ul>
            <Button href="/app" variant="secondary" className="mt-8">
              Naar mijn omgeving <ArrowRight />
            </Button>
          </div>
          <div aria-hidden className="grid grid-cols-2 gap-4">
            {[
              ["Locaties", "bg-brand-50"],
              ["Maatregelen", "bg-volt-300/40"],
              ["Rapportages", "bg-paper"],
              ["Subsidies", "bg-brand-100"],
            ].map(([label, bg]) => (
              <div key={label} className={`flex aspect-[4/3] flex-col justify-between rounded-2xl p-5 ${bg}`}>
                <span className="text-sm font-semibold">{label}</span>
                <span className="h-2 w-2/3 rounded-full bg-ink/10" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Faq() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading eyebrow="Veelgestelde vragen" title="Goed om te weten" />
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-12 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
