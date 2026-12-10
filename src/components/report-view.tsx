import Link from "next/link";
import type { ReactNode } from "react";
import { StyleBars, StyleRadar, ThemeScores, ValueBalance } from "@/components/charts";
import { Compass } from "@/components/compass";
import { MIN_FEEDBACK, type AnalysisInput, type Report } from "@/lib/advice";
import { fases } from "@/lib/instruments/intake";
import { planSections } from "@/lib/instruments/plan";
import { styles } from "@/lib/instruments/profiel";

type Props = {
  input: AnalysisInput;
  report: Report;
  adopted: Set<string>;
  /** Server-action om een adviesactie over te nemen; niet meegeven in coachweergave. */
  onAdopt?: (key: string) => Promise<void>;
};

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="break-inside-avoid scroll-mt-8 py-10 print:py-6">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>
      <h2 className="mb-6 text-2xl font-bold sm:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export function ReportView({ input, report, adopted, onAdopt }: Props) {
  const { profiel, quickscan, kernwaarden, intake, plan, feedback } = input;
  const dom = profiel ? styles[profiel.dominant] : null;

  return (
    <article className="report">
      {/* Hero */}
      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 p-8 text-white sm:p-12 print:rounded-none">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-sun-400/25 blur-3xl" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-sm font-semibold text-sun-300">Persoonlijk ondernemersprofiel</p>
            <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{input.name}</h1>
            {intake?.bedrijfsnaam && (
              <p className="mt-2 text-brand-100">
                {intake.bedrijfsnaam}
                {intake.sector && ` · ${intake.sector}`}
                {intake.fase && ` · ${fases[intake.fase]}`}
              </p>
            )}
            {dom && (
              <p className="mt-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white/10 px-4 py-2 text-sm backdrop-blur">
                <span className="size-2.5 shrink-0 rounded-full bg-sun-400" />
                <span>
                  Ondernemersstijl: <strong>{dom.name}</strong>
                </span>
                <span className="text-brand-100">{dom.tagline}</span>
              </p>
            )}
          </div>
          <Compass className="hidden size-36 md:block" />
        </div>
        {report.summary.length > 0 && (
          <div className="relative mt-8 max-w-3xl space-y-2 text-lg leading-relaxed text-brand-50">
            {report.summary.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
        )}
      </header>

      {report.nextSteps.length > 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-brand-200 bg-brand-50/60 p-6 print:hidden">
          <p className="font-semibold">Je profiel wordt completer met elke stap ({report.completeness}%)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.nextSteps.map((s) => (
              <Link key={s.href} href={s.href} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100">
                {s.label} →
              </Link>
            ))}
          </div>
        </div>
      )}

      <nav aria-label="Onderdelen" className="sticky top-0 z-10 -mx-2 mt-6 flex gap-1 overflow-x-auto bg-paper/90 px-2 py-2 backdrop-blur print:hidden">
        {[
          ["acties", "Actiepunten"],
          ["stijl", "Ondernemersstijl"],
          ["quickscan", "QuickScan"],
          ["kompas", "Kernwaarden"],
          ["plan", "Plan"],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-ink-soft hover:bg-white hover:text-ink">
            {label}
          </a>
        ))}
      </nav>

      {/* Actiepunten */}
      <Section id="acties" eyebrow="Advies" title="Jouw actiepunten">
        {report.insights.length > 0 && (
          <div className="mb-8 grid gap-4 md:grid-cols-2">
            {report.insights.map((i) => (
              <div key={i.title} className="rounded-3xl bg-white p-6 ring-1 ring-line">
                <p className="text-sm font-semibold text-brand-600">{i.title}</p>
                <p className="mt-2 leading-relaxed">{i.text}</p>
              </div>
            ))}
          </div>
        )}
        {report.actions.length === 0 ? (
          <p className="text-ink-soft">Vul de QuickScan en je Ondernemersstijl in om persoonlijke actiepunten te krijgen.</p>
        ) : (
          <ol className="space-y-4">
            {report.actions.map((a, idx) => {
              const isAdopted = adopted.has(a.key);
              return (
                <li key={a.key} className="break-inside-avoid rounded-3xl bg-white p-6 ring-1 ring-line sm:p-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-2xl font-display font-bold ${
                        a.priority === 1 ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-700"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink-soft">{a.category}</span>
                        {a.priority === 1 && (
                          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">Eerst oppakken</span>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold">{a.title}</h3>
                      <p className="mt-1 text-ink-soft">{a.why}</p>
                      <ul className="mt-4 space-y-2">
                        {a.steps.map((s) => (
                          <li key={s} className="flex gap-3 text-sm">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {onAdopt && (
                      <form action={onAdopt.bind(null, a.key)} className="print:hidden">
                        <button
                          disabled={isAdopted}
                          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                            isAdopted ? "bg-emerald-50 text-emerald-700" : "bg-ink text-white hover:bg-brand-800"
                          }`}
                        >
                          {isAdopted ? "✓ In actieplan" : "+ Actieplan"}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Section>

      {/* Stijl */}
      <Section id="stijl" eyebrow="Ondernemersstijl" title={dom ? `Jouw kracht als ${dom.name.toLowerCase()}` : "Ondernemersstijl"}>
        {profiel && dom ? (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 ring-1 ring-line">
              <StyleRadar self={profiel.scores} others={feedback.scores} />
              {feedback.scores && (
                <p className="mt-2 text-center text-xs text-ink-soft">Gestippeld: gemiddelde van {feedback.respondents} feedbackgevers</p>
              )}
            </div>
            <div className="rounded-3xl bg-white p-6 ring-1 ring-line">
              <StyleBars self={profiel.scores} others={feedback.scores} />
              {!feedback.scores && (
                <p className="mt-5 text-xs text-ink-soft">
                  De spiegel van je omgeving verschijnt hier zodra minimaal {MIN_FEEDBACK} mensen je 360° feedback hebben ingevuld.
                </p>
              )}
            </div>
            <div className="rounded-3xl bg-emerald-50/70 p-6">
              <h3 className="font-bold text-emerald-900">Je sterke kanten</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {dom.strengths.map((s) => (
                  <li key={s}>✓ {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-sun-300/25 p-6">
              <h3 className="font-bold">Je valkuilen</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {dom.pitfalls.map((s) => (
                  <li key={s}>! {s}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <Empty href="/portal/profiel" label="Vul je Ondernemersstijl in" />
        )}
      </Section>

      <Section id="quickscan" eyebrow="QuickScan" title="Hoe gaat het nu?">
        {quickscan ? <ThemeScores scores={quickscan} /> : <Empty href="/portal/quickscan" label="Doe de QuickScan" />}
      </Section>

      <Section id="kompas" eyebrow="Kernwaarden" title="Jouw innerlijke kompas">
        {kernwaarden && kernwaarden.core.length ? (
          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-3xl bg-gradient-to-br from-white to-brand-50 p-7 ring-1 ring-line">
              <div className="flex flex-wrap gap-2">
                {kernwaarden.core.map((v) => (
                  <span key={v} className="rounded-full bg-brand-600 px-3 py-1 text-sm font-semibold text-white">
                    {v}
                  </span>
                ))}
              </div>
              <p className="mt-5 whitespace-pre-line italic leading-relaxed">{kernwaarden.kompas}</p>
            </div>
            <div className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <h3 className="mb-4 font-bold">Waardenbalans</h3>
              {report.valueBalance && <ValueBalance balance={report.valueBalance} />}
            </div>
          </div>
        ) : (
          <Empty href="/portal/kernwaarden" label="Bepaal je kernwaarden" />
        )}
      </Section>

      <Section id="plan" eyebrow="Persoonlijk Ondernemers Plan" title="Je koers">
        {plan && Object.values(plan).some((v) => v.trim()) ? (
          <div className="grid gap-4 md:grid-cols-2">
            {planSections.map((s) =>
              plan[s.key]?.trim() ? (
                <div key={s.key} className="break-inside-avoid rounded-3xl bg-white p-6 ring-1 ring-line">
                  <h3 className="font-bold text-brand-700">{s.title}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{plan[s.key]}</p>
                </div>
              ) : null,
            )}
          </div>
        ) : (
          <Empty href="/portal/plan" label="Schrijf je ondernemersplan" />
        )}
      </Section>

      <footer className="border-t border-line pt-6 text-xs text-ink-soft">
        Dit profiel is gebaseerd op je eigen antwoorden en is bedoeld als startpunt voor het gesprek met je coach. Het is geen
        psychologische of medische diagnose.
      </footer>
    </article>
  );
}

function Empty({ href, label }: { href: string; label: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-line p-8 text-center">
      <p className="text-ink-soft">Dit onderdeel is nog niet ingevuld.</p>
      <Link href={href} className="mt-3 inline-flex font-semibold text-brand-700 print:hidden">
        {label} →
      </Link>
    </div>
  );
}
