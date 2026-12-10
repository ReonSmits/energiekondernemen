import "server-only";
import { eq } from "drizzle-orm";
import type { ProfielSiteData } from "@/components/profiel-site/types";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { getActions, getReport, loadVerdieping } from "@/lib/data";
import { db, schema } from "@/lib/db";
import type { User } from "@/lib/db/schema";
import { emptyDrieluik, ikigaiDelen, levensgebieden } from "@/lib/instruments/verdieping";
import { styleKeys, styles } from "@/lib/instruments/profiel";
import { qsThemeKeys, qsThemes, signal, signalLabel } from "@/lib/instruments/quickscan";

type Options = {
  readOnly: boolean;
  /** Gedeelde versie via een link: lege onderdelen verbergen, en alleen tonen wat de ondernemer heeft aangezet. */
  shared?: { welzijn: boolean; prive: boolean };
};

/** Alle gegevens voor de profielpagina van één ondernemer. */
export async function buildProfielData(subject: User, { readOnly, shared }: Options): Promise<ProfielSiteData> {
  const [{ input, report }, v, actions, coach, ai] = await Promise.all([
    getReport(subject.id, subject.name),
    loadVerdieping(subject.id),
    getActions(subject.id),
    subject.coachId ? db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, subject.coachId)) : Promise.resolve([]),
    getCoachConfig(),
  ]);
  const welzijn = !shared || shared.welzijn;

  const p = input.profiel;
  const fb = input.feedback.scores;
  return {
    naam: subject.name,
    voornaam: subject.name.split(" ")[0],
    readOnly,
    shared: !!shared,
    coachName: shared ? null : (coach[0]?.name ?? null),
    digitaleCoach: !shared && aiEnabled(subject) ? ai.naam : null,
    verhaal: v.verhaal,
    stijl: p
      ? {
          dominant: { ...styles[p.dominant], strengths: [...styles[p.dominant].strengths], pitfalls: [...styles[p.dominant].pitfalls] },
          secondary: styles[p.secondary].name,
          bars: styleKeys.map((k) => ({ key: k, name: styles[k].name, color: styles[k].color, self: p.scores[k], others: fb ? fb[k] : null })),
          respondents: fb ? input.feedback.respondents : 0,
        }
      : null,
    quickscan:
      welzijn && input.quickscan
        ? qsThemeKeys.map((k) => {
            const score = input.quickscan![k];
            return { key: k, name: qsThemes[k].name, score, signal: signal(score), label: signalLabel[signal(score)] };
          })
        : null,
    kernwaarden: input.kernwaarden?.core.length
      ? {
          core: input.kernwaarden.core,
          overig: input.kernwaarden.selected.filter((x) => !input.kernwaarden!.core.includes(x)),
          kompas: input.kernwaarden.kompas,
        }
      : null,
    levenswiel:
      welzijn && v.levenswiel
        ? { gebieden: levensgebieden.map((g) => ({ label: g.label, ...v.levenswiel!.scores[g.key] })), volgendeStap: v.levenswiel.volgendeStap }
        : null,
    ikigai: v.ikigai ? { ...v.ikigai, labels: Object.fromEntries(ikigaiDelen.map((d) => [d.key, d.label])) } : null,
    // Het privédeel van het drieluik gaat alleen mee als de ondernemer dat zelf heeft aangezet.
    drieluik: v.drieluik && shared && !shared.prive ? { ...v.drieluik, prive: emptyDrieluik.prive } : v.drieluik,
    doelen: v.doelen,
    doelActies: Object.fromEntries(
      actions.filter((a) => a.key?.startsWith("doel:")).map((a) => [a.key!, { id: a.id, title: a.title, status: a.status }]),
    ),
    advies: welzijn ? report.actions.slice(0, 3).map((a) => ({ title: a.title, why: a.why, steps: a.steps })) : [],
    completeness: report.completeness,
  };
}
