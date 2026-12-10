import "server-only";
import { buildReport } from "@/lib/advice";
import { getActions, loadAnalysis, loadVerdieping } from "@/lib/data";
import { aanleidingen, fases } from "@/lib/instruments/intake";
import { styles, styleKeys } from "@/lib/instruments/profiel";
import { qsThemeKeys, qsThemes, signal } from "@/lib/instruments/quickscan";
import { drieluikKolommen, ikigaiDelen, levensgebieden, perspectieven } from "@/lib/instruments/verdieping";

/**
 * Bouwt het profiel dat de digitale coach te zien krijgt.
 * Dataminimalisatie: geen e-mailadres, geen gezondheidsgegevens, geen privé-deel van het drieluik
 * en geen notities van de coach. De voornaam is genoeg om iemand aan te spreken.
 */
export async function buildCoachContext(userId: string, fullName: string) {
  const voornaam = fullName.split(" ")[0] || fullName;
  const [input, verdieping, actions] = await Promise.all([loadAnalysis(userId, voornaam), loadVerdieping(userId), getActions(userId)]);
  const report = buildReport(input);
  const out: string[] = [`Profiel van de ondernemer (bijgewerkt). Voornaam: ${voornaam}.`];
  const add = (title: string, lines: (string | false | null | undefined)[]) => {
    const body = lines.filter(Boolean);
    if (body.length) out.push(`\n## ${title}\n${body.join("\n")}`);
  };

  const i = input.intake;
  if (i) {
    const reden = i.aanleiding
      .map((k) => aanleidingen.find((a) => a.key === k))
      .filter((a) => a && !("health" in a))
      .map((a) => a!.label);
    add("Over de ondernemer", [
      i.sector && `Sector: ${i.sector}`,
      i.jarenOndernemer && `Jaren ondernemer: ${i.jarenOndernemer}`,
      i.medewerkers && `Medewerkers: ${i.medewerkers}`,
      i.fase && `Fase: ${fases[i.fase]}`,
      i.urenPerWeek && `Uren per week: ${i.urenPerWeek}`,
      reden.length > 0 && `Aanleiding: ${reden.join("; ")}`,
      i.uitdaging && `Grootste uitdaging: ${i.uitdaging}`,
      i.ambitie && `Ambitie: ${i.ambitie}`,
      i.doelCoaching && `Wat coaching moet opleveren: ${i.doelCoaching}`,
    ]);
  }
  if (input.profiel) {
    const p = input.profiel;
    add("Ondernemersstijl (0-100)", [
      `Dominant: ${styles[p.dominant].name}, daarna ${styles[p.secondary].name}.`,
      styleKeys.map((k) => `${styles[k].name} ${p.scores[k]}`).join(", "),
      input.feedback.scores &&
        `360° feedback (gemiddelde van ${input.feedback.respondents} mensen): ` +
          styleKeys.map((k) => `${styles[k].name} ${input.feedback.scores![k]}`).join(", "),
    ]);
  }
  if (input.quickscan) {
    add(
      "QuickScan (0-100, hoger is beter)",
      qsThemeKeys.map((k) => `${qsThemes[k].name}: ${input.quickscan![k]} (${signal(input.quickscan![k])})`),
    );
  }
  if (input.kernwaarden?.core.length) {
    const kw = input.kernwaarden;
    add("Kernwaarden", [
      kw.core.map((v) => `${v}${kw.meanings[v]?.betekenis ? `: ${kw.meanings[v].betekenis}` : ""}`).join("\n"),
      kw.kompas && `Persoonlijk kompas: ${kw.kompas}`,
    ]);
  }
  const { levenswiel: lw, ikigai, drieluik, doelen, verhaal } = verdieping;
  if (lw) {
    add("Levenswiel (0-10: toen, nu, straks)", [
      ...levensgebieden.map((g) => `${g.label}: ${lw.scores[g.key].toen}, ${lw.scores[g.key].nu}, ${lw.scores[g.key].straks}`),
      lw.volgendeStap && `Volgende stap: ${lw.volgendeStap}`,
    ]);
  }
  if (ikigai) {
    add("Leiderschap-ikigai", [
      ...ikigaiDelen.map((d) => ikigai.delen[d.key].tekst && `${d.label}: ${ikigai.delen[d.key].tekst}`),
      ikigai.kern && `Kern: ${ikigai.kern}`,
      ikigai.impact && `Leiderschapsimpact: ${ikigai.impact}`,
    ]);
  }
  if (drieluik) {
    add(
      "Drieluik (zakelijk)",
      drieluikKolommen.map((k) => drieluik.zakelijk[k.key].tekst && `${k.label}: ${drieluik.zakelijk[k.key].tekst}`),
    );
  }
  if (doelen) {
    add(
      "Doelen",
      perspectieven.map((p) => {
        const d = doelen[p.key];
        if (!d.titel) return null;
        return `${p.label}: ${d.titel}. Over 3 jaar: ${d.over3jaar || "-"}. Over 1 jaar: ${d.over1jaar || "-"}. Dit kwartaal: ${d.ditKwartaal || "-"}.`;
      }),
    );
  }
  if (verhaal?.kernzin) add("Eigen kernzin", [verhaal.kernzin, verhaal.les && `Belangrijkste inzicht: ${verhaal.les}`]);
  if (input.plan) {
    add("Persoonlijk Ondernemers Plan", [
      input.plan.missie && `Missie: ${input.plan.missie}`,
      input.plan.visie && `Visie: ${input.plan.visie}`,
      input.plan.doelen && `Doelen: ${input.plan.doelen}`,
    ]);
  }
  add("Advies uit de analyse (belangrijkste eerst)", report.actions.slice(0, 5).map((a) => `- ${a.title}: ${a.why}`));
  const open = actions.filter((a) => a.status !== "klaar");
  add("Actieplan", [
    ...open.slice(0, 15).map((a) => `- [${a.status}] ${a.title}`),
    `Afgerond: ${actions.length - open.length} van ${actions.length} acties.`,
  ]);
  if (out.length === 1) out.push("\nDe ondernemer heeft nog geen stappen van de analyse ingevuld.");
  return out.join("\n");
}
