/**
 * Kernwaarden met indeling naar de vier hogere-orde dimensies van Schwartz (1992; Schwartz e.a., 2012):
 * openheid voor verandering, zelfversterking, behoud en zelfoverstijging.
 */
export const dimensions = {
  openheid: { name: "Openheid voor verandering", text: "Vrijheid, nieuwsgierigheid en uitdaging" },
  zelfversterking: { name: "Zelfversterking", text: "Prestatie, invloed en succes" },
  behoud: { name: "Behoud", text: "Zekerheid, structuur en betrouwbaarheid" },
  zelfoverstijging: { name: "Zelfoverstijging", text: "Zorg voor anderen, verbinding en rechtvaardigheid" },
} as const;

export type Dimension = keyof typeof dimensions;

export const values: { name: string; dimension: Dimension }[] = [
  { name: "Autonomie", dimension: "openheid" },
  { name: "Avontuur", dimension: "openheid" },
  { name: "Creativiteit", dimension: "openheid" },
  { name: "Innovatief", dimension: "openheid" },
  { name: "Nieuwsgierigheid", dimension: "openheid" },
  { name: "Ontwikkeling", dimension: "openheid" },
  { name: "Plezier", dimension: "openheid" },
  { name: "Uitdaging", dimension: "openheid" },
  { name: "Vrijheid", dimension: "openheid" },
  { name: "Moed", dimension: "openheid" },
  { name: "Ambitie", dimension: "zelfversterking" },
  { name: "Daadkracht", dimension: "zelfversterking" },
  { name: "Deskundigheid", dimension: "zelfversterking" },
  { name: "Erkenning", dimension: "zelfversterking" },
  { name: "Excellentie", dimension: "zelfversterking" },
  { name: "Invloed", dimension: "zelfversterking" },
  { name: "Leiderschap", dimension: "zelfversterking" },
  { name: "Resultaat", dimension: "zelfversterking" },
  { name: "Status", dimension: "zelfversterking" },
  { name: "Succes", dimension: "zelfversterking" },
  { name: "Betrouwbaarheid", dimension: "behoud" },
  { name: "Discipline", dimension: "behoud" },
  { name: "Financiële zekerheid", dimension: "behoud" },
  { name: "Gezondheid", dimension: "behoud" },
  { name: "Kwaliteit", dimension: "behoud" },
  { name: "Loyaliteit", dimension: "behoud" },
  { name: "Professionaliteit", dimension: "behoud" },
  { name: "Rust", dimension: "behoud" },
  { name: "Structuur", dimension: "behoud" },
  { name: "Traditie", dimension: "behoud" },
  { name: "Verantwoordelijkheid", dimension: "behoud" },
  { name: "Zekerheid", dimension: "behoud" },
  { name: "Balans", dimension: "zelfoverstijging" },
  { name: "Betrokkenheid", dimension: "zelfoverstijging" },
  { name: "Duurzaamheid", dimension: "zelfoverstijging" },
  { name: "Eerlijkheid", dimension: "zelfoverstijging" },
  { name: "Familie", dimension: "zelfoverstijging" },
  { name: "Integriteit", dimension: "zelfoverstijging" },
  { name: "Openheid", dimension: "zelfoverstijging" },
  { name: "Rechtvaardigheid", dimension: "zelfoverstijging" },
  { name: "Respect", dimension: "zelfoverstijging" },
  { name: "Samenwerking", dimension: "zelfoverstijging" },
  { name: "Transparant", dimension: "zelfoverstijging" },
  { name: "Verbinding", dimension: "zelfoverstijging" },
  { name: "Vertrouwen", dimension: "zelfoverstijging" },
  { name: "Vriendschap", dimension: "zelfoverstijging" },
  { name: "Zingeving", dimension: "zelfoverstijging" },
  { name: "Zorgzaamheid", dimension: "zelfoverstijging" },
];

export const MIN_CORE = 4;
export const MAX_CORE = 8;

export type KernwaardenData = {
  step: number;
  selected: string[];
  core: string[];
  meanings: Record<string, { betekenis: string; gedrag: string }>;
  kompas: string;
};

export const emptyKernwaarden: KernwaardenData = { step: 1, selected: [], core: [], meanings: {}, kompas: "" };

export function dimensionBalance(core: string[]) {
  const counts: Record<Dimension, number> = { openheid: 0, zelfversterking: 0, behoud: 0, zelfoverstijging: 0 };
  for (const v of core) {
    const d = values.find((x) => x.name === v)?.dimension;
    if (d) counts[d]++;
  }
  return counts;
}
