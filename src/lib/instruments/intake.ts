export type IntakeData = {
  bedrijfsnaam: string;
  sector: string;
  jarenOndernemer: string;
  medewerkers: "0" | "1-4" | "5-19" | "20+" | "";
  fase: "start" | "groei" | "stabiel" | "herstart" | "overdracht" | "";
  urenPerWeek: string;
  aanleiding: string[];
  uitdaging: string;
  ambitie: string;
  doelCoaching: string;
};

export const emptyIntake: IntakeData = {
  bedrijfsnaam: "",
  sector: "",
  jarenOndernemer: "",
  medewerkers: "",
  fase: "",
  urenPerWeek: "",
  aanleiding: [],
  uitdaging: "",
  ambitie: "",
  doelCoaching: "",
};

export const fases = {
  start: "Startfase (0-3 jaar)",
  groei: "Groeifase",
  stabiel: "Stabiel",
  herstart: "Herstart of herstel",
  overdracht: "Overdracht of afbouw",
} as const;

export const aanleidingen = [
  { key: "dip", label: "Ik zit in een dip of loop vast" },
  { key: "groei", label: "Ik wil groei in goede banen leiden" },
  { key: "balans", label: "Ik zoek een betere balans tussen werk en privé" },
  { key: "regie", label: "Ik wil meer grip op mijn agenda en bedrijf" },
  { key: "financien", label: "Ik heb financiële zorgen of een financieringsvraag" },
  { key: "focus", label: "Ik wil mijn focus en strategie aanscherpen" },
  // Gezondheidsgegevens: alleen beschikbaar na expliciete toestemming (AVG art. 9).
  { key: "ao", label: "Ik werk aan herstel na (gedeeltelijke) arbeidsongeschiktheid", health: true },
] as const;
