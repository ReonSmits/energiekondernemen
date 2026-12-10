import type { LikertItem } from "./likert";

/**
 * QuickScan Ondernemers-APK (eigen instrument). Vier thema's, elk 6 items, over de afgelopen 3 maanden.
 * Hoge score = gunstig. Geïnspireerd op constructen uit o.a. werk-thuisinterferentie (Geurts e.a., 2005),
 * uitputting en bevlogenheid (Schaufeli e.a.), financiële geletterdheid van ondernemers en
 * tijd- en prioriteitenmanagement (Claessens e.a., 2007). Items zijn zelf geschreven.
 * Dit is geen medische of psychologische diagnose.
 */
export const QUICKSCAN_VERSION = "1.0";

export const qsThemes = {
  balans: { name: "Balans werk en privé", short: "Balans" },
  financien: { name: "Geld en financiën", short: "Financiën" },
  energie: { name: "Gezond ondernemen", short: "Energie" },
  grip: { name: "Grip en controle", short: "Grip" },
} as const;

export type QsTheme = keyof typeof qsThemes;
export const qsThemeKeys = Object.keys(qsThemes) as QsTheme[];

const q = (id: string, scale: QsTheme, self: string, reverse = false): LikertItem => ({ id, scale, self, reverse });

export const quickscanItems: LikertItem[] = [
  q("b1", "balans", "Ik heb voldoende tijd voor mijn partner, familie en vrienden."),
  q("b2", "balans", "Ik ben ook 's avonds en in het weekend in gedachten met mijn bedrijf bezig.", true),
  q("b3", "balans", "Mijn thuisfront steunt mij in mijn ondernemerschap."),
  q("b4", "balans", "Ik kom voldoende toe aan ontspanning, sport of hobby's."),
  q("b5", "balans", "Mijn werk gaat ten koste van mijn privéleven.", true),
  q("b6", "balans", "Ik kan na het werk goed loskomen van mijn zaak."),

  q("f1", "financien", "Ik haal voldoende inkomen uit mijn bedrijf."),
  q("f2", "financien", "Ik weet precies wat ik verdien aan mijn producten of diensten."),
  q("f3", "financien", "Ik maak me zorgen of ik mijn rekeningen kan blijven betalen.", true),
  q("f4", "financien", "Ik heb een financiële buffer voor tegenvallers of investeringen."),
  q("f5", "financien", "Ik werk met een actuele begroting of prognose."),
  q("f6", "financien", "Mijn prijzen zijn goed onderbouwd."),

  q("e1", "energie", "Ik heb plezier in het ondernemen."),
  q("e2", "energie", "Ik voel me aan het eind van een werkdag uitgeput.", true),
  q("e3", "energie", "Ik voel me fit genoeg om mijn werk goed te doen."),
  q("e4", "energie", "Ik heb het gevoel dat ik leegloop.", true),
  q("e5", "energie", "In mijn bedrijf doe ik vooral dingen die bij mij passen."),
  q("e6", "energie", "Ik kijk met vertrouwen naar de toekomst van mijn bedrijf."),

  q("g1", "grip", "Ik bepaal zelf hoe mijn agenda eruitziet."),
  q("g2", "grip", "Ik weet wat mijn prioriteiten zijn en werk daar ook echt aan."),
  q("g3", "grip", "De waan van de dag bepaalt mijn werkdag.", true),
  q("g4", "grip", "Te veel in mijn bedrijf hangt van mij af.", true),
  q("g5", "grip", "Ik kan taken met een gerust hart aan anderen overlaten."),
  q("g6", "grip", "Ik heb overzicht over wat er in mijn bedrijf gebeurt."),
];

export type Signal = "groen" | "oranje" | "rood";
export const signal = (score: number): Signal => (score >= 70 ? "groen" : score >= 50 ? "oranje" : "rood");
export const signalLabel: Record<Signal, string> = {
  groen: "Gaat goed",
  oranje: "Aandachtspunt",
  rood: "Vraagt actie",
};
