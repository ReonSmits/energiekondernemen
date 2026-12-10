/**
 * Verdieping: levenswiel, ikigai, drieluik, doelen (SMARTI) en mijn verhaal.
 * Dit zijn reflectie-instrumenten uit de coachingspraktijk, geen tests met normscores.
 * Ze leveren de inhoud voor de persoonlijke profielpagina.
 */

// ---------- Levenswiel ----------
export const levensgebieden = [
  { key: "groei", label: "Persoonlijke groei" },
  { key: "werk", label: "Werk en onderneming" },
  { key: "geld", label: "Geld" },
  { key: "relatie", label: "Relatie en liefde" },
  { key: "familie", label: "Familie" },
  { key: "vrienden", label: "Vrienden" },
  { key: "gezondheid", label: "Gezondheid en energie" },
  { key: "vrijetijd", label: "Vrije tijd" },
] as const;
export type Levensgebied = (typeof levensgebieden)[number]["key"];
export type WielScore = { toen: number; nu: number; straks: number };
export type LevenswielData = { scores: Record<Levensgebied, WielScore>; volgendeStap: string };
export const emptyLevenswiel: LevenswielData = {
  scores: Object.fromEntries(levensgebieden.map((g) => [g.key, { toen: 5, nu: 5, straks: 7 }])) as Record<
    Levensgebied,
    WielScore
  >,
  volgendeStap: "",
};

// ---------- Ikigai ----------
/** Vier cirkels, vier overlappingen en een kern, zoals in de leiderschap-ikigai. */
export const ikigaiDelen = [
  { key: "waarden", label: "Waarden", type: "cirkel", vraag: "Waar sta je voor? Wat vind je echt belangrijk?" },
  { key: "talenten", label: "Talenten", type: "cirkel", vraag: "Waar ben je goed in, zonder dat het moeite kost?" },
  { key: "energie", label: "Energie", type: "cirkel", vraag: "Waar krijg je energie van?" },
  { key: "bijdrage", label: "Bijdrage", type: "cirkel", vraag: "Wat wil je betekenen voor klanten, mensen en de wereld?" },
  { key: "kracht", label: "Kracht", type: "overlap", vraag: "Waarden en talenten samen. Wat is je kracht?" },
  { key: "passie", label: "Passie", type: "overlap", vraag: "Waarden en energie samen. Waar brand je voor?" },
  { key: "rol", label: "Ideale rol", type: "overlap", vraag: "Talenten en bijdrage samen. Welke rol past bij jou?" },
  { key: "ambitie", label: "Ambitie", type: "overlap", vraag: "Energie en bijdrage samen. Wat wil je bereiken?" },
] as const;
export type IkigaiKey = (typeof ikigaiDelen)[number]["key"];
export type IkigaiData = { delen: Record<IkigaiKey, { tekst: string; woorden: string }>; kern: string; impact: string };
export const emptyIkigai: IkigaiData = {
  delen: Object.fromEntries(ikigaiDelen.map((d) => [d.key, { tekst: "", woorden: "" }])) as IkigaiData["delen"],
  kern: "",
  impact: "",
};

// ---------- Drieluik ----------
export const drieluikKolommen = [
  { key: "verleden", label: "Verleden", vraag: "Waar kom je vandaan? Wat heeft je gevormd?" },
  { key: "heden", label: "Heden", vraag: "Waar sta je nu? Wat kenmerkt deze periode?" },
  { key: "toekomst", label: "Toekomst", vraag: "Waar ga je naartoe? Hoe ziet het eruit als het goed gaat?" },
] as const;
export type DrieluikKolom = (typeof drieluikKolommen)[number]["key"];
export type DrieluikVak = { beelden: string; tekst: string };
export type DrieluikData = { zakelijk: Record<DrieluikKolom, DrieluikVak>; prive: Record<DrieluikKolom, DrieluikVak> };
const leegVak = (): Record<DrieluikKolom, DrieluikVak> =>
  Object.fromEntries(drieluikKolommen.map((k) => [k.key, { beelden: "", tekst: "" }])) as Record<DrieluikKolom, DrieluikVak>;
export const emptyDrieluik: DrieluikData = { zakelijk: leegVak(), prive: leegVak() };

// ---------- Doelen (SMARTI planningspiramide) ----------
export const perspectieven = [
  { key: "persoon", label: "Ik als persoon" },
  { key: "ondernemer", label: "Ik als ondernemer" },
  { key: "onderneming", label: "Ik en mijn onderneming" },
] as const;
export type Perspectief = (typeof perspectieven)[number]["key"];
export const smarti = [
  { key: "s", letter: "S", label: "Specifiek", vraag: "Wat precies?" },
  { key: "m", letter: "M", label: "Meetbaar", vraag: "Hoe weet je dat het gelukt is?" },
  { key: "a", letter: "A", label: "Acceptabel", vraag: "Waarom wil jij dit echt?" },
  { key: "r", letter: "R", label: "Realistisch", vraag: "Waarom is dit haalbaar?" },
  { key: "t", letter: "T", label: "Tijdgebonden", vraag: "Wanneer is het klaar?" },
  { key: "i", letter: "I", label: "Inspirerend", vraag: "Wat maakt het de moeite waard?" },
] as const;
export type SmartiKey = (typeof smarti)[number]["key"];
export type Doel = {
  titel: string;
  waarom: string;
  over3jaar: string;
  over1jaar: string;
  ditKwartaal: string;
  smarti: Record<SmartiKey, string>;
  acties: [string, string, string];
};
export type DoelenData = Record<Perspectief, Doel>;
const leegDoel = (): Doel => ({
  titel: "",
  waarom: "",
  over3jaar: "",
  over1jaar: "",
  ditKwartaal: "",
  smarti: { s: "", m: "", a: "", r: "", t: "", i: "" },
  acties: ["", "", ""],
});
export const emptyDoelen: DoelenData = { persoon: leegDoel(), ondernemer: leegDoel(), onderneming: leegDoel() };

/** Sleutel waarmee een doelactie in de actielijst staat, zodat opslaan geen dubbelingen maakt. */
export const doelActieKey = (p: Perspectief, i: number) => `doel:${p}:${i}`;

// ---------- Mijn verhaal ----------
export type VerhaalData = {
  kop1: string;
  kop2: string;
  kernzin: string;
  tegel: string;
  badge: string;
  verleden: string;
  nu: string;
  toekomst: string;
  les: string;
};
export const emptyVerhaal: VerhaalData = {
  kop1: "",
  kop2: "",
  kernzin: "",
  tegel: "",
  badge: "",
  verleden: "",
  nu: "",
  toekomst: "",
  les: "",
};
export const verhaalVelden: { key: keyof VerhaalData; label: string; hint: string; max: number; rows?: number }[] = [
  { key: "kop1", label: "Kop, regel 1", hint: "Hoe omschrijf je jezelf? Bijvoorbeeld ‘bouwer en’.", max: 30 },
  { key: "kop2", label: "Kop, regel 2", hint: "Bijvoorbeeld ‘verbinder’.", max: 30 },
  { key: "kernzin", label: "Kernzin", hint: "Wie ben je en waar ga je voor? Eén of twee zinnen.", max: 240, rows: 2 },
  { key: "tegel", label: "Tegelwijsheid", hint: "Je drive in maximaal acht woorden.", max: 80 },
  { key: "badge", label: "Drie woorden", hint: "Drie kernwoorden, gescheiden door een spatie. Samen maximaal 30 tekens.", max: 30 },
  { key: "verleden", label: "Waar ik vandaan kom", hint: "Een korte alinea.", max: 900, rows: 4 },
  { key: "nu", label: "Waar ik nu sta", hint: "Een korte alinea.", max: 900, rows: 4 },
  { key: "toekomst", label: "Waar ik naartoe wil", hint: "Een korte alinea.", max: 900, rows: 4 },
  { key: "les", label: "Mijn belangrijkste inzicht", hint: "Eén zin die je wilt onthouden.", max: 200, rows: 2 },
];
