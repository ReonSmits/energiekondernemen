import { MIN_FEEDBACK } from "./advice";
import type { Module } from "./db/schema";

/**
 * De route door de online omgeving: drie fasen tijdens het traject en een vierde fase voor daarna.
 * Menu, dashboard en coachomgeving lezen allemaal deze lijst.
 */
export const phases = [
  {
    key: "analyse",
    title: "Analyse",
    text: "Waar sta je en wat voor ondernemer ben je?",
    steps: [
      { key: "intake", href: "/portal/intake", title: "Over jou", text: "Jouw bedrijf, situatie en ambities", minutes: 5 },
      { key: "profiel", href: "/portal/profiel", title: "Ondernemersstijl", text: "Welk type ondernemer ben jij?", minutes: 8 },
      { key: "quickscan", href: "/portal/quickscan", title: "QuickScan", text: "Balans, financiën, energie en grip", minutes: 5 },
      { key: "feedback", href: "/portal/feedback", title: "360° feedback", text: "Hoe zien anderen jou?", minutes: 5 },
    ],
  },
  {
    key: "verdieping",
    title: "Verdieping",
    text: "Wat drijft je en waar wil je naartoe?",
    steps: [
      { key: "levenswiel", href: "/portal/levenswiel", title: "Levenswiel", text: "Toen, nu en straks in acht gebieden", minutes: 10 },
      { key: "kernwaarden", href: "/portal/kernwaarden", title: "Kernwaarden", text: "Jouw innerlijke kompas", minutes: 20 },
      { key: "ikigai", href: "/portal/ikigai", title: "Ikigai", text: "Waarden, talenten, energie en bijdrage", minutes: 20 },
      { key: "drieluik", href: "/portal/drieluik", title: "Drieluik", text: "Verleden, heden en toekomst in beelden", minutes: 20 },
    ],
  },
  {
    key: "plan",
    title: "Plan",
    text: "Van inzicht naar actie.",
    steps: [
      { key: "doelen", href: "/portal/doelen", title: "Doelen", text: "Drie doelen met de SMARTI-piramide", minutes: 25 },
      { key: "plan", href: "/portal/plan", title: "Ondernemersplan", text: "Je koers in zes onderdelen", minutes: 30 },
      { key: "verhaal", href: "/portal/verhaal", title: "Mijn verhaal", text: "De woorden voor je profielpagina", minutes: 15 },
    ],
  },
  {
    key: "reflectie",
    title: "Na het traject",
    text: "Blijven groeien met je doelen en een vaste reflectie.",
    steps: [{ key: "reflectie", href: "/portal/reflectie", title: "Reflectie", text: "Elke maand je energie, balans en doelen bijhouden", minutes: 10 }],
  },
] as const;

/** De fase na het traject heeft geen eindpunt: je komt er steeds op terug. Hij telt niet mee in de voortgang. */
export const ONGOING_PHASE = "reflectie";

export type PhaseKey = (typeof phases)[number]["key"];
export const phaseKeys = phases.map((p) => p.key) as PhaseKey[];

/** Welke fasen mag deze gebruiker doen? Coaches en beheerders zien altijd alles. */
export function openPhaseKeys(user: { role: string; openPhases: string[] }): PhaseKey[] {
  if (user.role !== "ondernemer") return phaseKeys;
  return phaseKeys.filter((k) => user.openPhases.includes(k));
}

export function phaseOfStep(key: StepKey): PhaseKey {
  return phases.find((p) => p.steps.some((s) => s.key === key))!.key;
}

export type StepKey = (typeof phases)[number]["steps"][number]["key"];
/** De stappen van het traject zelf (fase 1 tot en met 3): daarop telt de voortgang. */
export const allSteps = phases.filter((p) => p.key !== ONGOING_PHASE).flatMap((p) => p.steps.map((s) => ({ ...s, phase: p.title })));

export function stepStates(progress: {
  status: Partial<Record<Module, "bezig" | "afgerond">>;
  feedbackDone: number;
  feedbackInvited: number;
  reflecties?: number;
}) {
  const state = (key: StepKey): "afgerond" | "bezig" | undefined =>
    key === "reflectie"
      ? progress.reflecties
        ? "bezig"
        : undefined
      : key === "feedback"
      ? progress.feedbackDone >= MIN_FEEDBACK
        ? "afgerond"
        : progress.feedbackInvited
          ? "bezig"
          : undefined
      : progress.status[key];
  const done = allSteps.filter((s) => state(s.key) === "afgerond").length;
  return { state, done, percent: Math.round((done / allSteps.length) * 100) };
}
