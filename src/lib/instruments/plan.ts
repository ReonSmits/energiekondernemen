/** Persoonlijk Ondernemers Plan: zes onderdelen, kort en praktisch. */
export const planSections = [
  {
    key: "motivatie",
    title: "Motivatie",
    question: "Waarom onderneem je? Wat drijft je en geeft je energie?",
    hint: "Denk aan je kernwaarden en aan momenten waarop je echt plezier had in je werk.",
  },
  {
    key: "visie",
    title: "Visie",
    question: "Waar staat jouw bedrijf over drie tot vijf jaar?",
    hint: "Beschrijf het zo concreet mogelijk: wat doe je, voor wie, met wie, en hoe ziet jouw week eruit?",
  },
  {
    key: "missie",
    title: "Missie",
    question: "Wat doe je voor wie, en waarom kiezen klanten voor jou?",
    hint: "Eén of twee zinnen. Waarin onderscheid je je?",
  },
  {
    key: "doelen",
    title: "Doelen",
    question: "Welke concrete doelen wil je het komende jaar bereiken?",
    hint: "Maak ze specifiek en meetbaar, bijvoorbeeld omzet, uren per week of aantal klanten.",
  },
  {
    key: "strategie",
    title: "Strategie",
    question: "Hoe ga je die doelen bereiken? Welke keuzes maak je?",
    hint: "Ook wat je níet meer gaat doen is een keuze.",
  },
  {
    key: "acties",
    title: "Actieplan",
    question: "Welke acties zet je de komende drie maanden in gang?",
    hint: "Eén actie per regel. Ze komen automatisch in je actielijst.",
  },
] as const;

export type PlanKey = (typeof planSections)[number]["key"];
export type PlanData = Record<PlanKey, string>;
export const emptyPlan = Object.fromEntries(planSections.map((s) => [s.key, ""])) as PlanData;
