import Link from "next/link";
import { Card, Notice, PageTitle, ProgressRing } from "@/components/portal-ui";
import { ArrowRight } from "@/components/ui";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { allSteps, phases, stepStates } from "@/lib/steps";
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

  const { state: stepState, percent } = stepStates(progress);
  const next = allSteps.find((s) => stepState(s.key) !== "afgerond");
  const openActions = actions.filter((a) => a.status !== "klaar");
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <PageTitle eyebrow="Overzicht" title={`Welkom, ${firstName}`} intro="Doorloop de analyse in je eigen tempo. Je voortgang wordt automatisch bewaard." />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Opgeslagen. Mooi, op naar de volgende stap.</Notice>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col gap-6 bg-gradient-to-br from-brand-700 to-brand-900 text-white sm:flex-row sm:items-center">
          <div className="rounded-full bg-white p-1">
            <ProgressRing value={percent} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-sun-300">Jouw route · {next?.phase ?? "Klaar"}</p>
            {next ? (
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
        return (
          <section key={phase.key}>
            <h2 className="mt-10 text-xl font-bold">{phase.title}</h2>
            <p className="mb-4 text-sm text-ink-soft">{phase.text}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {phase.steps.map((s, i) => {
                const st = stepState(s.key);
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
              Er is nog geen coach aan je gekoppeld. Wil je kennismaken? Bel 06 - 295 066 57 of mail info@energiekondernemen.nl.
            </p>
          )}
        </Card>
      </div>
    </>
  );
}
