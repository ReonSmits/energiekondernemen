import type { DoelenData, DrieluikData, IkigaiData, LevenswielData, VerhaalData } from "@/lib/instruments/verdieping";

/** Alles wat de profielpagina nodig heeft, als gewone (serialiseerbare) data. */
export type ProfielSiteData = {
  naam: string;
  voornaam: string;
  readOnly: boolean;
  /** Bekeken via een gedeelde link: lege onderdelen en knoppen naar de eigen omgeving verbergen. */
  shared: boolean;
  /** Versie voor de PDF: alle onderdelen statisch en volledig zichtbaar. */
  pdf?: boolean;
  coachName: string | null;
  digitaleCoach: string | null;
  verhaal: VerhaalData | null;
  stijl: {
    dominant: { name: string; tagline: string; strengths: string[]; pitfalls: string[]; role: string };
    secondary: string;
    bars: { key: string; name: string; color: string; self: number; others: number | null }[];
    respondents: number;
  } | null;
  quickscan: { key: string; name: string; score: number; signal: "groen" | "oranje" | "rood"; label: string }[] | null;
  kernwaarden: {
    core: string[];
    overig: string[];
    kompas: string;
    betekenis: { waarde: string; betekenis: string; gedrag: string }[];
    balans: { name: string; text: string; count: number }[];
  } | null;
  levenswiel: { gebieden: { label: string; toen: number; nu: number; straks: number }[]; volgendeStap: string } | null;
  ikigai: (IkigaiData & { labels: Record<string, string> }) | null;
  drieluik: DrieluikData | null;
  doelen: DoelenData | null;
  doelActies: Record<string, { id: string; title: string; status: "open" | "bezig" | "klaar" }>;
  advies: { title: string; why: string; steps: string[] }[];
  /** Opvallende inzichten uit de totaalanalyse. */
  inzichten: { title: string; text: string }[];
  /** Over de ondernemer en het bedrijf, uit de intake (zonder gezondheidsgegevens). */
  bedrijf: { naam: string; sector: string; jaren: string; medewerkers: string; fase: string; faseKey: string; ambitie: string } | null;
  /** 360° feedback. Null als de ondernemer nog geen eigen stijlbeeld heeft. */
  feedback: {
    respondents: number;
    invited: number;
    min: number;
    vergelijking: { name: string; color: string; self: number; others: number; diff: number }[];
    spiegel: string | null;
    waardering: string[];
    groei: string[];
  } | null;
  /** Persoonlijk Ondernemers Plan. */
  plan: { key: string; title: string; question: string; text: string }[] | null;
  /** Het eigen advies van de coach. */
  coachAdvies: { author: string; boodschap: string; kracht: string; adviezen: { titel: string; tekst: string }[] } | null;
  /** De route bij Energiek Ondernemen: fasen en stappen met hun status. */
  route: { title: string; text: string; steps: { title: string; done: boolean }[] }[];
  completeness: number;
  /** Wat de ondernemer al heeft gedaan, voor de band met mijlpalen. */
  mijlpalen: {
    stappen: number;
    stappenTotaal: number;
    fasenKlaar: string[];
    feedback: number;
    acties: number;
    maanden: number;
    reflecties: number;
    /** Energie van de eerste en laatste reflectie; alleen met welzijn. */
    energie: { van: number; naar: number } | null;
  };
  /**
   * Persoonlijke teksten van de digitale coach. Ze vullen aan waar de ondernemer zelf niets schreef.
   * Portret en inzichten ontbreken in een gedeelde versie zonder welzijn.
   */
  ai: {
    naam: string;
    portret: string;
    kracht: string[];
    letOp: string[];
    inzichten: { title: string; text: string }[];
  } | null;
};

export type { LevenswielData };
