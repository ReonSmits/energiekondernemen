import "server-only";
import { eq } from "drizzle-orm";
import type { ProfielSiteData } from "@/components/profiel-site/types";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { getProfielAi, heeftTeksten } from "@/lib/ai/profiel";
import { getReflections } from "@/lib/reflectie";
import { getActions, getAssessment, getProgress, getReport, loadVerdieping } from "@/lib/data";
import { MIN_FEEDBACK } from "@/lib/advice";
import { getCoachAdvice, hasCoachAdvies } from "@/lib/coach-advice";
import { phaseGuidance } from "@/lib/guidance";
import { fases, type IntakeData } from "@/lib/instruments/intake";
import { dimensionBalance, dimensions, type Dimension } from "@/lib/instruments/kernwaarden";
import { planSections } from "@/lib/instruments/plan";
import { ONGOING_PHASE, phases, stepStates } from "@/lib/steps";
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
  const [{ input, report }, v, actions, coach, ai, intake, progress, coachAdvice, profielAi, reflecties] = await Promise.all([
    getReport(subject.id, subject.name),
    loadVerdieping(subject.id),
    getActions(subject.id),
    subject.coachId ? db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, subject.coachId)) : Promise.resolve([]),
    getCoachConfig(),
    getAssessment<IntakeData>(subject.id, "intake"),
    getProgress(subject.id),
    getCoachAdvice(subject.id),
    subject.aiConsentAt && aiEnabled(subject) ? getProfielAi(subject.id) : Promise.resolve(null),
    getReflections(subject.id),
  ]);
  // Teksten van de digitale coach: alleen met toestemming en zolang de ondernemer ze niet heeft uitgezet.
  const t = profielAi && !profielAi.uit && heeftTeksten(profielAi.teksten) ? profielAi.teksten : null;
  const { state } = stepStates(progress);
  const welzijn = !shared || shared.welzijn;

  const p = input.profiel;
  const fb = input.feedback.scores;
  const open = (input.feedback as { open?: { waardering: string[]; groei: string[] } }).open ?? { waardering: [], groei: [] };
  const i = intake?.data;
  const medewerkers: Record<string, string> = { "0": "Geen, ik werk alleen", "1-4": "1 tot 4", "5-19": "5 tot 19", "20+": "20 of meer" };
  const gaps = report.gaps.map((g) => ({ name: styles[g.style].name, color: styles[g.style].color, self: g.self, others: g.others, diff: g.diff }));
  const biggest = [...gaps].sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];
  return {
    naam: subject.name,
    voornaam: subject.name.split(" ")[0],
    readOnly,
    shared: !!shared,
    coachName: shared ? null : (coach[0]?.name ?? null),
    digitaleCoach: !shared && aiEnabled(subject) ? ai.naam : null,
    // Eigen woorden gaan voor; waar de ondernemer niets schreef, vullen de teksten van de digitale coach aan.
    verhaal:
      v.verhaal || t
        ? {
            ...(v.verhaal ?? { kop1: "", kop2: "", badge: "", verleden: "", nu: "", toekomst: "" }),
            kernzin: v.verhaal?.kernzin || t?.kernzin || "",
            tegel: v.verhaal?.tegel || t?.tegel || "",
            les: v.verhaal?.les || t?.les || "",
          }
        : null,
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
          betekenis: input.kernwaarden.core
            .map((w) => ({ waarde: w, ...(input.kernwaarden!.meanings[w] ?? { betekenis: "", gedrag: "" }) }))
            .filter((m) => m.betekenis || m.gedrag),
          balans: (Object.entries(dimensionBalance(input.kernwaarden.core)) as [Dimension, number][]).map(([k, count]) => ({
            name: dimensions[k].name,
            text: dimensions[k].text,
            count,
          })),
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
    inzichten: welzijn ? report.insights.slice(0, 4) : [],
    bedrijf:
      i && (i.bedrijfsnaam || i.sector || i.ambitie)
        ? {
            naam: i.bedrijfsnaam,
            sector: i.sector,
            jaren: i.jarenOndernemer,
            medewerkers: medewerkers[i.medewerkers] ?? "",
            fase: i.fase ? fases[i.fase] : "",
            faseKey: i.fase ?? "",
            ambitie: i.ambitie,
          }
        : null,
    feedback: p
      ? {
          respondents: input.feedback.respondents,
          invited: progress.feedbackInvited,
          min: MIN_FEEDBACK,
          vergelijking: gaps,
          spiegel: t?.spiegel || (
            biggest && Math.abs(biggest.diff) >= 10
              ? biggest.diff > 0
                ? `Anderen zien meer ${biggest.name.toLowerCase()} in mij dan ik zelf. Misschien onderschat ik die kant van mezelf.`
                : `Ik zie mezelf meer als ${biggest.name.toLowerCase()} dan anderen doen. Laat ik die kant genoeg zien?`
              : gaps.length
                ? "Hoe ik mezelf zie en hoe anderen mij zien, ligt dicht bij elkaar."
                : null),
          // De woorden van feedbackgevers gaan niet mee met een gedeelde link: zij schreven ze voor de ondernemer zelf.
          waardering: shared ? [] : open.waardering,
          groei: shared ? [] : open.groei,
        }
      : null,
    plan:
      input.plan && planSections.some((s) => input.plan![s.key]?.trim())
        ? planSections.map((s) => ({ key: s.key, title: s.title, question: s.question, text: input.plan![s.key]?.trim() ?? "" })).filter((s) => s.text)
        : null,
    coachAdvies:
      welzijn && coachAdvice && hasCoachAdvies(coachAdvice.advies) ? { author: coachAdvice.author, ...coachAdvice.advies } : null,
    // De route van het traject zelf; de doorlopende fase na het traject hoort niet bij het profiel.
    route: phases.filter((ph) => ph.key !== ONGOING_PHASE).map((ph) => ({
      title: ph.title,
      text: phaseGuidance[ph.key].uitkomst,
      steps: ph.steps.map((st) => ({ title: st.title, done: state(st.key) === "afgerond" })),
    })),
    completeness: report.completeness,
    mijlpalen: (() => {
      const route = phases.filter((ph) => ph.key !== ONGOING_PHASE);
      const stappen: { key: string }[] = route.flatMap((ph) => [...ph.steps] as { key: string }[]);
      // Reflecties staan nieuwste eerst.
      const eerste = reflecties.at(-1);
      const laatste = reflecties[0];
      return {
        stappen: stappen.filter((st) => state(st.key as never) === "afgerond").length,
        stappenTotaal: stappen.length,
        fasenKlaar: route.filter((ph) => ([...ph.steps] as { key: string }[]).every((st) => state(st.key as never) === "afgerond")).map((ph) => ph.title),
        feedback: input.feedback.respondents,
        acties: actions.filter((a) => a.status === "klaar").length,
        maanden: Math.max(
          1,
          Math.round((Date.now() - Math.min(subject.createdAt.getTime(), eerste?.createdAt.getTime() ?? Infinity)) / (30.4 * 24 * 3600_000)),
        ),
        reflecties: reflecties.length,
        energie: welzijn && eerste && laatste && reflecties.length > 1 ? { van: eerste.energie, naar: laatste.energie } : null,
      };
    })(),
    ai: t
      ? {
          naam: ai.naam,
          portret: welzijn ? t.portret : "",
          kracht: t.kracht,
          letOp: t.letOp,
          inzichten: welzijn ? t.inzichten.map((x) => ({ title: x.titel, text: x.tekst })) : [],
        }
      : null,
  };
}
