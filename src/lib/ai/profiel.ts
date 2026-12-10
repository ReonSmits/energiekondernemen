import "server-only";
import { createHash } from "node:crypto";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { getAssessment, loadAnalysis, loadVerdieping, saveAssessment } from "@/lib/data";
import { styles } from "@/lib/instruments/profiel";
import { qsThemes, signal } from "@/lib/instruments/quickscan";
import { AI_MODEL, aiEnabled, aiLive, anthropic, fallbackParams, getCoachConfig } from "./client";
import { buildCoachContext } from "./context";

// Persoonlijke teksten voor de profielpagina, geschreven door de digitale coach op basis van het hele
// profiel. Ze vullen aan wat de ondernemer zelf niet schreef; eigen teksten gaan altijd voor.
// Opgeslagen als versleutelde module "profiel-ai", met een vingerafdruk van het profiel waarop ze
// gebaseerd zijn, zodat de pagina kan laten zien dat er iets veranderd is.

const Teksten = z.object({
  portret: z.string(),
  kernzin: z.string(),
  tegel: z.string(),
  kracht: z.array(z.string()),
  letOp: z.array(z.string()),
  spiegel: z.string(),
  inzichten: z.array(z.object({ titel: z.string(), tekst: z.string() })),
  les: z.string(),
});
export type ProfielTeksten = z.infer<typeof Teksten>;

export type ProfielAi = {
  teksten: ProfielTeksten;
  /** Vingerafdruk van het profiel waarop de teksten gebaseerd zijn. */
  basis: string;
  at: string;
  /** De ondernemer heeft de teksten uitgezet. */
  uit?: boolean;
  /** Bezig met schrijven sinds dit tijdstip. */
  bezigSinds?: string | null;
  fout?: boolean;
};

const INSTRUCTIE = `Schrijf persoonlijke teksten voor de profielpagina van deze ondernemer, op basis van het profiel hieronder. De pagina is van de ondernemer zelf en kan gedeeld worden met mensen om hem of haar heen.

Regels:
- Schrijf in de ik-vorm, in eenvoudig Nederlands, met korte zinnen. Het is de stem van de ondernemer, niet die van een coach.
- Maak het echt persoonlijk: verbind de onderdelen met elkaar (stijl, kernwaarden, ikigai, levenswiel, 360°, doelen) en gebruik de eigen woorden van de ondernemer. Niets algemeens dat op iedereen past.
- Verzin niets. Laat een veld leeg (of een lege lijst) als het profiel er te weinig over zegt.
- Krachtig en eerlijk, niet zweverig. Geen marketingtaal, geen superlatieven, geen dubbele punten en geen gedachtestreepjes.
- Noem geen namen van partners, familie, klanten of bedrijven en niets over gezondheid of arbeidsongeschiktheid.
- kernzin, tegel, kracht, letOp, spiegel en les mogen ook in een gedeelde versie staan. Schrijf daarin dus niets over het levenswiel, de QuickScan of andere persoonlijke zorgen.

Velden:
- portret: twee korte alinea's (samen hooguit 110 woorden), gescheiden door een lege regel. Wie ik ben als ondernemer, wat mij drijft en waar ik nu sta. Dit is de analyse over mezelf.
- kernzin: wie ik ben en waar ik voor ga, één zin van hooguit 25 woorden.
- tegel: mijn drive als tegelwijsheid, hooguit acht woorden, zonder punt aan het eind.
- kracht: drie korte punten over mijn kracht, specifiek voor mij (niet de algemene kenmerken van de stijl).
- letOp: twee of drie korte punten waar ik op let, specifiek voor mij en positief verwoord.
- spiegel: één of twee zinnen over het verschil of de overeenkomst tussen mijn eigen beeld en dat van anderen (360°). Leeg als er geen 360° feedback is.
- inzichten: drie opvallende inzichten die ontstaan als je de onderdelen naast elkaar legt, elk met een titel van hooguit zes woorden en een tekst van twee zinnen.
- les: het belangrijkste inzicht als citaat van één korte zin.`;

const clean = (t: string, max: number) => t.replace(/\s+—\s+|\s+–\s+/g, ", ").trim().slice(0, max);

function normaliseer(t: ProfielTeksten): ProfielTeksten {
  return {
    portret: clean(t.portret.replace(/\n{3,}/g, "\n\n"), 1200),
    kernzin: clean(t.kernzin, 240),
    tegel: clean(t.tegel, 80).replace(/\.$/, ""),
    kracht: t.kracht.map((x) => clean(x, 160)).filter(Boolean).slice(0, 3),
    letOp: t.letOp.map((x) => clean(x, 160)).filter(Boolean).slice(0, 3),
    spiegel: clean(t.spiegel, 300),
    inzichten: t.inzichten
      .map((x) => ({ titel: clean(x.titel, 60), tekst: clean(x.tekst, 360) }))
      .filter((x) => x.titel && x.tekst)
      .slice(0, 3),
    les: clean(t.les, 140),
  };
}

/** Vingerafdruk van het profiel zoals de digitale coach het ziet. */
export async function profielBasis(userId: string, name: string) {
  const context = await buildCoachContext(userId, name);
  return { context, basis: createHash("sha256").update(context).digest("hex").slice(0, 32) };
}

export async function getProfielAi(userId: string) {
  return (await getAssessment<ProfielAi>(userId, "profiel-ai"))?.data ?? null;
}

async function bewaar(userId: string, data: ProfielAi) {
  await saveAssessment(userId, "profiel-ai", data, true);
}

async function schrijfAI(context: string): Promise<ProfielTeksten | null> {
  const config = await getCoachConfig();
  const response = await anthropic().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: betaZodOutputFormat(Teksten) },
    system: [{ type: "text", text: config.system }],
    messages: [{ role: "user", content: `${INSTRUCTIE}\n\n${context}` }],
    ...fallbackParams(),
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  return response.parsed_output;
}

/** Zonder API-sleutel (demo): teksten uit vaste zinnen, gevuld met het eigen profiel. */
async function schrijfDemo(userId: string, name: string): Promise<ProfielTeksten> {
  const voornaam = name.split(" ")[0];
  const [a, v] = await Promise.all([loadAnalysis(userId, voornaam), loadVerdieping(userId)]);
  const stijl = a.profiel ? styles[a.profiel.dominant] : null;
  const tweede = a.profiel ? styles[a.profiel.secondary] : null;
  const waarden = a.kernwaarden?.core.map((w) => w.toLowerCase()) ?? [];
  const w = (i: number) => waarden[i] ?? "";
  const doel = v.doelen?.ondernemer?.ditKwartaal || v.doelen?.ondernemer?.over3jaar || "";
  const laag = a.quickscan
    ? (Object.entries(a.quickscan) as [keyof typeof qsThemes, number][]).filter(([, s]) => signal(s) !== "groen").map(([k]) => qsThemes[k].short.toLowerCase())
    : [];
  const fb = a.feedback.scores;
  const gap = a.profiel && fb
    ? (Object.keys(fb) as (keyof typeof fb)[]).map((k) => ({ k, d: fb[k] - a.profiel!.scores[k] })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d))[0]
    : null;
  const stijlNaam = stijl?.name.toLowerCase() ?? "ondernemer";
  return normaliseer({
    portret: [
      `Ik ben een ${stijlNaam}${tweede ? ` met een ${tweede.name.toLowerCase()}-kant` : ""}. ${waarden.length ? `${w(0).charAt(0).toUpperCase() + w(0).slice(1)}${w(1) ? ` en ${w(1)}` : ""} geven richting aan hoe ik werk en wat ik belangrijk vind.` : ""}`,
      `${laag.length ? `Op dit moment ${laag.length > 1 ? "vragen" : "vraagt"} vooral ${laag.slice(0, 2).join(" en ")} mijn aandacht. ` : ""}${doel ? `Mijn volgende stap is helder, ${doel.charAt(0).toLowerCase() + doel.slice(1).replace(/\.$/, "")}.` : "Ik kies bewust waar ik mijn energie in steek."}`,
    ].join("\n\n"),
    kernzin: `Als ${stijlNaam} bouw ik aan een bedrijf dat past bij ${w(0) ? `${w(0)}${w(1) ? ` en ${w(1)}` : ""}` : "wie ik ben"}.`,
    tegel: w(0) ? `Kiezen voor ${w(0)} is kiezen voor mezelf` : "Elke stap telt",
    // Zonder AI geen eigen lijstjes: dan blijven de kenmerken van de stijl staan.
    kracht: [],
    letOp: [],
    spiegel: gap && Math.abs(gap.d) >= 10
      ? gap.d > 0
        ? `Anderen zien meer ${styles[gap.k].name.toLowerCase()} in mij dan ik zelf. Die kant mag ik vaker laten zien.`
        : `Ik zie mezelf meer als ${styles[gap.k].name.toLowerCase()} dan anderen. Ik vraag me af of ik die kant genoeg laat zien.`
      : "",
    inzichten: [
      stijl && w(0) ? { titel: `${stijl.name} met ${w(0)}`, tekst: `Mijn stijl en mijn belangrijkste waarde versterken elkaar. Daar zit mijn kracht als ik keuzes maak.` } : null,
      laag.length ? { titel: "Waar mijn energie weglekt", tekst: `${laag[0].charAt(0).toUpperCase() + laag[0].slice(1)} kost mij nu energie. Een kleine verandering daar levert veel op.` } : null,
      doel ? { titel: "Mijn doel als kompas", tekst: `Mijn doel geeft richting aan wat ik wel en niet doe. Ik toets nieuwe kansen daaraan.` } : null,
    ].filter((x): x is { titel: string; tekst: string } => !!x),
    les: w(0) ? `Wie ${w(0)} kiest, kiest richting.` : "Eerst richting, dan snelheid.",
  });
}

/** Schrijft de teksten en slaat ze op. Draait meestal na het antwoord (after). */
export async function verrijkProfiel(user: { id: string; name: string; email: string; aiConsentAt: Date | null }) {
  if (!aiEnabled(user) || !user.aiConsentAt) return;
  const vorige = await getProfielAi(user.id);
  try {
    const { context, basis } = await profielBasis(user.id, user.name);
    const ruw = aiLive() ? await schrijfAI(context) : await schrijfDemo(user.id, user.name);
    if (!ruw) throw new Error("geen teksten (weigering)");
    await bewaar(user.id, { teksten: normaliseer(ruw), basis, at: new Date().toISOString(), uit: false, bezigSinds: null });
  } catch (err) {
    console.error("[profiel-ai]", err);
    if (vorige) await bewaar(user.id, { ...vorige, bezigSinds: null, fout: true });
    else await bewaar(user.id, { teksten: leeg, basis: "", at: new Date().toISOString(), bezigSinds: null, fout: true });
  }
}

export const leeg: ProfielTeksten = { portret: "", kernzin: "", tegel: "", kracht: [], letOp: [], spiegel: "", inzichten: [], les: "" };

export async function markeerBezig(userId: string) {
  const vorige = await getProfielAi(userId);
  await bewaar(userId, { ...(vorige ?? { teksten: leeg, basis: "", at: new Date().toISOString() }), bezigSinds: new Date().toISOString(), fout: false });
}

export async function zetUit(userId: string, uit: boolean) {
  const vorige = await getProfielAi(userId);
  if (vorige) await bewaar(userId, { ...vorige, uit });
}

export const heeftTeksten = (t: ProfielTeksten) =>
  !!(t.portret || t.kernzin || t.tegel || t.kracht.length || t.inzichten.length || t.les);
