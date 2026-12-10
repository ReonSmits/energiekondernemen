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
  kernwaarden: { core: string[]; overig: string[]; kompas: string } | null;
  levenswiel: { gebieden: { label: string; toen: number; nu: number; straks: number }[]; volgendeStap: string } | null;
  ikigai: (IkigaiData & { labels: Record<string, string> }) | null;
  drieluik: DrieluikData | null;
  doelen: DoelenData | null;
  doelActies: Record<string, { id: string; title: string; status: "open" | "bezig" | "klaar" }>;
  advies: { title: string; why: string; steps: string[] }[];
  completeness: number;
};

export type { LevenswielData };
