import Link from "next/link";
import { getContact } from "@/lib/contacts";
import { Card, Notice, PageTitle, ProgressRing } from "@/components/portal-ui";
import { ArrowRight } from "@/components/ui";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { allSteps, ONGOING_PHASE, openPhaseKeys, phaseOfStep, phases, stepStates, type StepKey } from "@/lib/steps";
import { phaseGuidance, stepGuidance } from "@/lib/guidance";
import { requireUser } from "@/lib/auth";
import { getActions, getNotes, getProgress, getReport } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export default async function Dashboard({ searchParams }: PageProps<"/portal">) {
  const user = await requireUser();
  const sp = await searchParams;
  const [progress, { report }, actions, notes, { naam: digitaleCoach }] = await Promise.all([
    getProgress(user.id),
    getReport(user.id, user.name),
    getActions(user.id),
    getNotes(user.id),
    getCoachConfig(),
  ]);
  const coach = user.coachId
    ? (await db.select().from(schema.users).where(eq(schema.users.id, user.coachId)))[0]
    : null;

  const { state: stepState, percent, done } = stepStates(progress);
  const started = allSteps.some((s) => stepState(s.key));
  const totalMinutes = allSteps.reduce((n, s) => n + s.minutes, 0);
  const savedKey = typeof sp.opgeslagen === "string" && sp.opgeslagen in stepGuidance ? (sp.opgeslagen as StepKey) : null;
  const open = openPhaseKeys(user);
  const allDone = allSteps.every((s) => stepState(s.key) === "afgerond");
  const next = allSteps.find((s) => stepState(s.key) !== "afgerond" && open.includes(phaseOfStep(s.key)));
  const nextLocked = phases.find((p) => p.key !== ONGOING_PHASE && !open.includes(p.key));
  const openActions = actions.filter((a) => a.status !== "klaar");
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <PageTitle
        eyebrow="Overzicht"
        title={`Welkom, ${firstName}`}
        intro={
          started
            ? `Je hebt ${done} van de ${allSteps.length} stappen afgerond. Ga verder waar je gebleven was, in je eigen tempo.`
            : "Fijn dat je er bent. Hieronder lees je hoe de route werkt. Je kunt op elk moment stoppen: alles wordt bewaard."
        }
      />
      {user.trajectEndedAt && (
        <Card className="mb-6 bg-gradient-to-br from-sun-300/50 to-brand-100">
          <p className="text-sm font-semibold text-brand-700">Je traject is afgerond</p>
          <h2 className="mt-1 text-2xl font-bold">Je omgeving blijft van jou</h2>
          <p className="mt-2 max-w-3xl text-ink-soft">
            Je profiel, doelen, plan en actieplan blijven bewaard. Gebruik ze om je doelen bij te houden en kijk elke maand even terug en vooruit
            met een korte reflectie.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/portal/reflectie" className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Reflectie doen <ArrowRight />
            </Link>
            <Link href="/portal/doelen" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold ring-1 ring-line hover:bg-paper">
              Mijn doelen bijwerken
            </Link>
          </div>
        </Card>
      )}
      {sp.fase === "dicht" && (
        <div className="mb-6">
          <Notice tone="info">
            <strong>Deze fase staat nog dicht.</strong> Je coach zet de volgende fase voor je open, meestal na jullie gesprek over de vorige fase.
          </Notice>
        </div>
      )}
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">
            <strong>Opgeslagen.</strong> {savedKey ? stepGuidance[savedKey].klaar : "Mooi, op naar de volgende stap."}
          </Notice>
        </div>
      )}

      {!started && (
        <Card className="mb-6">
          <p className="text-sm font-semibold text-brand-600">Zo werkt de route</p>
          <h2 className="mt-1 text-2xl font-bold">In drie fasen van inzicht naar actie</h2>
          <p className="mt-2 max-w-3xl text-ink-soft">
            Je doorloopt {allSteps.length} stappen, samen ongeveer {Math.round(totalMinutes / 60)} uur. Je hoeft dat niet in één keer te doen:
            veel ondernemers doen een of twee stappen per week. Bij elke stap lees je waarom hij belangrijk is en hoe je hem aanpakt. Na
            elke stap groeit je persoonlijke profielpagina. Na je traject komt er een vierde fase bij: daarin houd je met een korte maandelijkse
            reflectie je doelen levend.
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {phases.map((p, n) => (
              <li key={p.key} className="rounded-2xl bg-paper p-5">
                <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{n + 1}</span>
                <h3 className="mt-3 font-bold">{p.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{phaseGuidance[p.key].intro}</p>
                <p className="mt-3 text-sm">
                  <span className="font-semibold">Je krijgt:</span> {phaseGuidance[p.key].uitkomst}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            <p className="rounded-2xl border border-line p-4">
              <span className="block font-semibold">Je coach kijkt mee</span>
              Je coach ziet je antwoorden en bespreekt ze met je. Je staat er niet alleen voor.
            </p>
            <p className="rounded-2xl border border-line p-4">
              <span className="block font-semibold">Geen goed of fout</span>
              Het gaat om jouw beeld. Eerlijk is belangrijker dan mooi. Alles kun je later aanpassen.
            </p>
            <p className="rounded-2xl border border-line p-4">
              <span className="block font-semibold">Veilig bewaard</span>
              Alleen jij en je coach zien je gegevens. Lees meer bij{" "}
              <Link href="/portal/privacy" className="font-semibold text-brand-700 underline">
                privacy
              </Link>
              .
            </p>
          </div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col gap-6 bg-gradient-to-br from-brand-700 to-brand-900 text-white sm:flex-row sm:items-center">
          <div className="rounded-full bg-white p-1">
            <ProgressRing value={percent} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-sun-300">Jouw route · {next?.phase ?? (allDone ? "Klaar" : "Even wachten")}</p>
            {!next && !allDone ? (
              <>
                <h2 className="mt-1 text-2xl font-bold">Fase {nextLocked ? `${phases.indexOf(nextLocked) + 1} · ${nextLocked.title}` : ""} komt eraan</h2>
                <p className="mt-1 text-brand-100">
                  Je hebt alles gedaan wat nu openstaat. Bespreek je uitkomsten met {coach ? coach.name.split(" ")[0] : "je coach"}; daarna zet je coach de
                  volgende fase voor je open. Je krijgt dan een mail.
                </p>
                <Link href="/mijn-profiel" className="mt-4 inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sun-300">
                  Bekijk mijn profielpagina <ArrowRight />
                </Link>
              </>
            ) : next ? (
              <>
                <h2 className="mt-1 text-2xl font-bold">Volgende stap: {next.title}</h2>
                <p className="mt-1 text-brand-100">
                  {next.text} · ca. {next.minutes} minuten
                </p>
                <Link
                  href={next.href}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sun-300"
                >
                  {stepState(next.key) === "bezig" ? "Verder gaan" : "Beginnen"} <ArrowRight />
                </Link>
              </>
            ) : (
              <>
                <h2 className="mt-1 text-2xl font-bold">Alle stappen zijn gedaan</h2>
                <p className="mt-1 text-brand-100">Bekijk je persoonlijke profielpagina met advies en actiepunten.</p>
                <Link href="/mijn-profiel" className="mt-4 inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sun-300">
                  Naar mijn profielpagina <ArrowRight />
                </Link>
              </>
            )}
          </div>
        </Card>

        <Card className="flex flex-col">
          <p className="text-sm font-semibold text-brand-600">Mijn persoonlijke profiel</p>
          <p className="mt-2 flex-1 text-ink-soft">
            {report.summary[0] ?? "Na de eerste stappen groeit hier je persoonlijke profielpagina, met advies en concrete actiepunten."}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/mijn-profiel" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              Mijn profielpagina <ArrowRight />
            </Link>
            <Link href="/portal/rapport" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              Advies en rapport <ArrowRight />
            </Link>
          </div>
        </Card>
      </div>

      {aiEnabled(user) && (
        <Link
          href="/portal/digitale-coach"
          className="mt-5 flex flex-col gap-3 rounded-3xl bg-ink p-6 text-white transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            <span className="block text-sm font-semibold text-sun-300">Altijd beschikbaar</span>
            <span className="mt-1 block text-xl font-bold">Vastgelopen of een vraag? Praat met {digitaleCoach}</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold">
            Start gesprek <ArrowRight />
          </span>
        </Link>
      )}

      {phases.map((phase, pi) => {
        const offset = phases.slice(0, pi).reduce((n, p) => n + p.steps.length, 0);
        const locked = !open.includes(phase.key);
        return (
          <section key={phase.key}>
            <div className="mt-10 mb-4 flex flex-wrap items-end justify-between gap-2">
              <div className="max-w-3xl">
                <h2 className="text-xl font-bold">
                  Fase {pi + 1} · {phase.title}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{phaseGuidance[phase.key].intro}</p>
              </div>
              {locked ? (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-soft ring-1 ring-line">
                  🔒 {phase.key === ONGOING_PHASE ? "Gaat open als je traject is afgerond" : "Je coach zet deze fase open"}
                </span>
              ) : phase.key === ONGOING_PHASE ? (
                <span className="rounded-full bg-sun-300/40 px-3 py-1 text-xs font-semibold text-ink">Doorlopend · elke maand</span>
              ) : (() => {
                const klaar = phase.steps.filter((s) => stepState(s.key) === "afgerond").length;
                return (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      klaar === phase.steps.length ? "bg-emerald-50 text-emerald-700" : "bg-white text-ink-soft ring-1 ring-line"
                    }`}
                  >
                    {klaar === phase.steps.length ? "✓ Fase afgerond" : `${klaar} van ${phase.steps.length} afgerond`}
                  </span>
                );
              })()}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {phase.steps.map((s, i) => {
                const st = stepState(s.key);
                if (locked)
                  return (
                    <div key={s.key} className="rounded-2xl border border-dashed border-line bg-white/50 p-5 text-ink-soft" aria-disabled="true">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">Stap {offset + i + 1}</span>
                        <span aria-hidden="true">🔒</span>
                      </div>
                      <h3 className="mt-3 font-bold">{s.title}</h3>
                      <p className="mt-1 text-sm">{s.text}</p>
                    </div>
                  );
                return (
                  <Link
                    key={s.key}
                    href={s.href}
                    className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink-soft">Stap {offset + i + 1}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          st === "afgerond" ? "bg-emerald-50 text-emerald-700" : st === "bezig" ? "bg-sun-300/40 text-ink" : "bg-paper text-ink-soft"
                        }`}
                      >
                        {st === "afgerond" ? "Afgerond" : st === "bezig" ? "Bezig" : `${s.minutes} min`}
                      </span>
                    </div>
                    <h3 className="mt-3 font-bold group-hover:text-brand-700">{s.title}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{s.text}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Mijn actieplan</h2>
            <Link href="/portal/acties" className="text-sm font-semibold text-brand-700">
              Alles bekijken
            </Link>
          </div>
          {openActions.length ? (
            <ul className="mt-4 divide-y divide-line">
              {openActions.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className={`size-2.5 rounded-full ${a.status === "bezig" ? "bg-sun-500" : "bg-line"}`} />
                  {a.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">Nog geen acties. Neem acties over uit je advies, of voeg zelf iets toe.</p>
          )}
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Mijn coach</h2>
          {coach ? (
            <>
              <p className="mt-3 font-semibold">{coach.name}</p>
              <a href={`mailto:${coach.email}`} className="text-sm text-brand-700">
                {coach.email}
              </a>
              {notes[0] && (
                <div className="mt-4 rounded-2xl bg-paper p-4 text-sm">
                  <p className="text-xs text-ink-soft">Laatste bericht</p>
                  <p className="mt-1 line-clamp-3">{notes[0].body}</p>
                </div>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              Er is nog geen coach aan je gekoppeld. Wil je kennismaken? Bel {getContact("telefoon")?.label} of mail {getContact("email")?.label}.
            </p>
          )}
        </Card>
      </div>
    </>
  );
}
