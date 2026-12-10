import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Screenshot } from "@/components/screenshot";
import { ArrowRight, Button, Check, Container, Eyebrow, PageHero } from "@/components/ui";
import { instruments, routePhases, type Instrument } from "@/lib/site";

export const metadata: Metadata = {
  title: "Instrumenten",
  description:
    "De route in vier fasen: ondernemersstijl, QuickScan, 360° feedback, levenswiel, kernwaarden, ikigai, drieluik, doelen, Persoonlijk Ondernemers Plan, maandelijkse reflectie na je traject en je persoonlijke profielpagina.",
};

const groups = [
  ...routePhases.map((p, i) => ({ key: p.key, label: `Fase ${i + 1} · ${p.title}`, text: p.text })),
  { key: "resultaat", label: "Het resultaat", text: "Alles komt samen op jouw persoonlijke profielpagina, met het advies van je coach." },
];

export default function InstrumentenPage() {
  let n = 0;
  return (
    <>
      <PageHero
        eyebrow="Instrumenten"
        title="Ontdek waar jouw kracht ligt"
        intro="Je coach begeleidt je persoonlijk, bij jou thuis. Tussen de gesprekken door doe je in je eigen online omgeving de opdrachten, in drie fasen. Je coach zet elke fase voor je open en bespreekt de uitkomsten met je. Na je traject blijft de omgeving van jou: in de vierde fase houd je met een maandelijkse reflectie je doelen levend."
      />
      <Container className="py-16 sm:py-24">
        <nav aria-label="Fasen" className="mb-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {groups.map((g) => (
            <a key={g.key} href={`#fase-${g.key}`} className="rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-200">
              <p className="font-bold text-brand-700">{g.label}</p>
              <p className="mt-1 text-sm text-ink-soft">{g.text}</p>
            </a>
          ))}
        </nav>
        <div className="space-y-20">
          {groups.map((g) => (
            <section key={g.key} id={`fase-${g.key}`} className="scroll-mt-24">
              <Eyebrow>{g.label}</Eyebrow>
              <p className="max-w-3xl text-lg text-ink-soft">{g.text}</p>
              <div className="mt-8 space-y-6">
                {instruments
                  .filter((ins) => ins.phase === g.key)
                  .map((ins) => (
                    <InstrumentCard key={ins.slug} ins={ins} nr={++n} />
                  ))}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-ink-soft">De screenshots tonen verzonnen voorbeeldgegevens.</p>
        <div className="flex justify-center pt-6">
          <Button href="/contact">
            Maak kennis met een coach <ArrowRight />
          </Button>
        </div>
      </Container>
      <CtaBand />
    </>
  );
}

function InstrumentCard({ ins, nr }: { ins: Instrument; nr: number }) {
  return (
    <article id={ins.slug} className="grid scroll-mt-24 gap-8 rounded-3xl border border-line bg-white p-8 sm:p-10 lg:grid-cols-[1fr_1fr] lg:items-start">
      <div>
        <p className="text-sm font-semibold text-brand-600">{String(nr).padStart(2, "0")}</p>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{ins.title}</h2>
        <p className="mt-2 text-lg font-medium text-ink">{ins.short}</p>
        <div className="mt-4 space-y-3 text-ink-soft">
          {ins.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-paper p-5">
          <h3 className="font-bold">Wat levert het je op?</h3>
          <ul className="mt-3 space-y-2">
            {ins.benefits.map((b) => (
              <li key={b} className="flex gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-brand-500" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {ins.image && <Screenshot src={ins.image.src} alt={ins.image.alt} sizes="(min-width: 1024px) 40vw, 100vw" />}
    </article>
  );
}
