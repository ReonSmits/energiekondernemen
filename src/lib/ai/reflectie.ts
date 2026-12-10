import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { getAssessment } from "@/lib/data";
import { doelStatussen, getReflections, saveAnalyse, type Reflectie, type ReflectieAnalyse } from "@/lib/reflectie";
import { perspectieven, type DoelenData } from "@/lib/instruments/verdieping";
import { AI_MODEL, aiLive, anthropic, fallbackParams, getCoachConfig } from "./client";
import { buildCoachContext } from "./context";

type Gedateerd = Reflectie & { createdAt: Date };

const Analyse = z.object({
  samenvatting: z.string(),
  sterk: z.string(),
  aandacht: z.string(),
  adviezen: z.array(z.object({ titel: z.string(), tekst: z.string() })),
  signaal: z.enum(["goed", "let-op", "gesprek"]),
  gesprekReden: z.string(),
  hulp: z.boolean(),
});

const INSTRUCTIE = `Hieronder staat de nieuwste maandelijkse reflectie van deze ondernemer, met de reflecties van de maanden ervoor en het profiel.
Lees mee als ervaren ondernemerscoach en geef een korte, persoonlijke terugkoppeling.

Regels:
- Schrijf in de jij-vorm, warm en eerlijk, in eenvoudig Nederlands met korte zinnen.
- Gebruik de eigen woorden van de ondernemer. Verzin niets.
- Kijk naar de ontwikkeling: zijn energie en balans gestegen of gedaald ten opzichte van eerdere maanden? Hoe staan de doelen ervoor?
- Geen medisch, psychologisch, juridisch of fiscaal advies.
- Gebruik geen dubbele punten en geen gedachtestreepjes in de teksten.

Velden:
- samenvatting: twee of drie zinnen over hoe het nu gaat en wat opvalt in de ontwikkeling.
- sterk: één zin over wat goed gaat of wat de ondernemer goed doet.
- aandacht: één zin over wat aandacht vraagt. Leeg als er niets is.
- adviezen: één tot drie concrete, kleine stappen voor de komende maand, die passen bij de focus van de ondernemer. Titel kort, tekst één of twee zinnen.
- signaal: ‘goed’ als het de goede kant op gaat; ‘let-op’ als er iets schuurt (dalende cijfers, een doel dat bijsturing vraagt); ‘gesprek’ als een persoonlijk gesprek met de eigen coach verstandig is, bijvoorbeeld bij lage of sterk dalende energie of balans, meerdere doelen die vastlopen, of zorgen in de tekst.
- gesprekReden: bij ‘gesprek’ één vriendelijke zin waarom een gesprek met de coach nu helpt. Anders leeg.
- hulp: true alleen bij signalen van een crisis, uitputting of gedachten aan zelfbeschadiging. Dan verwijst de pagina naar de huisarts en 113.`;

/** Wat de regels zeggen, los van de AI: een vangnet dat altijd werkt. */
export function regelSignaal(nu: Reflectie, vorige?: Reflectie): ReflectieAnalyse["signaal"] {
  const daling = vorige ? Math.max(vorige.energie - nu.energie, vorige.balans - nu.balans) : 0;
  const bijsturen = Object.values(nu.doelen).filter((d) => d === "bijsturen").length;
  if (nu.energie <= 3 || nu.balans <= 3 || daling >= 3 || (vorige && vorige.energie <= 4 && nu.energie <= 4) || bijsturen >= 2) return "gesprek";
  if (nu.energie <= 5 || nu.balans <= 5 || daling >= 2 || bijsturen >= 1) return "let-op";
  return "goed";
}

const ernst = { goed: 0, "let-op": 1, gesprek: 2 } as const;
const zwaarste = (a: ReflectieAnalyse["signaal"], b: ReflectieAnalyse["signaal"]) => (ernst[a] >= ernst[b] ? a : b);

function beschrijf(r: Gedateerd, doelen: DoelenData | null) {
  const d = r.createdAt.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const doelRegels = perspectieven
    .filter((p) => r.doelen[p.key])
    .map((p) => `- ${doelen?.[p.key]?.titel || p.label}: ${doelStatussen.find((s) => s.key === r.doelen[p.key])?.label}`);
  return [
    `Datum: ${d}`,
    `Energie: ${r.energie}/10, balans werk-privé: ${r.balans}/10`,
    doelRegels.length ? `Doelen:\n${doelRegels.join("\n")}` : "",
    r.goed && `Wat ging goed: ${r.goed}`,
    r.geleerd && `Wat ik leerde: ${r.geleerd}`,
    r.focus && `Focus voor de komende maand: ${r.focus}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Analyse door de digitale coach (Claude). Geeft null bij een weigering. */
export async function analyseReflectieAI(
  user: { id: string; name: string },
  nu: Gedateerd,
  eerder: Gedateerd[],
  doelen: DoelenData | null,
): Promise<ReflectieAnalyse | null> {
  const [config, context] = await Promise.all([getCoachConfig(), buildCoachContext(user.id, user.name)]);
  const historie = eerder.slice(0, 6).map((r) => beschrijf(r, doelen)).join("\n\n");
  const response = await anthropic().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: betaZodOutputFormat(Analyse) },
    system: [{ type: "text", text: config.system }],
    messages: [
      {
        role: "user",
        content: `${INSTRUCTIE}\n\n# Nieuwste reflectie\n${beschrijf(nu, doelen)}\n\n# Eerdere reflecties\n${historie || "Geen: dit is de eerste."}\n\n# Profiel\n${context}`,
      },
    ],
    ...fallbackParams(),
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const a = response.parsed_output;
  const signaal = zwaarste(a.signaal, regelSignaal(nu, eerder[0]));
  return {
    bron: "ai",
    coach: config.naam,
    samenvatting: a.samenvatting,
    sterk: a.sterk,
    aandacht: a.aandacht,
    adviezen: a.adviezen.slice(0, 3),
    signaal,
    gesprekReden: a.gesprekReden || (signaal === "gesprek" ? standaardReden(nu, eerder[0]) : ""),
    hulp: a.hulp,
  };
}

function standaardReden(nu: Reflectie, vorige?: Reflectie) {
  if (nu.energie <= 4 && vorige && vorige.energie <= 4) return "Je energie is al een tijdje laag. Samen met je coach kijk je wat je nodig hebt.";
  if (vorige && Math.max(vorige.energie - nu.energie, vorige.balans - nu.balans) >= 3)
    return "Je cijfers zijn flink gedaald sinds de vorige keer. Een gesprek met je coach helpt om te zien wat er speelt.";
  if (Object.values(nu.doelen).filter((d) => d === "bijsturen").length >= 2)
    return "Meerdere doelen vragen om bijsturing. Met je coach kun je kiezen waar je je op richt.";
  return "Je cijfers zijn laag. Een persoonlijk gesprek met je coach helpt om weer grip te krijgen.";
}

/** Terugkoppeling zonder AI, op basis van vaste regels. Voor wie de digitale coach niet gebruikt, en als vangnet. */
export function analyseReflectieRegels(nu: Reflectie, vorige?: Reflectie): ReflectieAnalyse {
  const signaal = regelSignaal(nu, vorige);
  const trend = (k: "energie" | "balans") =>
    !vorige ? "" : nu[k] > vorige[k] ? `gestegen van ${vorige[k]} naar ${nu[k]}` : nu[k] < vorige[k] ? `gedaald van ${vorige[k]} naar ${nu[k]}` : `gelijk gebleven op ${nu[k]}`;
  const bereikt = Object.values(nu.doelen).filter((d) => d === "bereikt").length;
  const bijsturen = Object.values(nu.doelen).filter((d) => d === "bijsturen").length;
  const adviezen: ReflectieAnalyse["adviezen"] = [];
  if (nu.focus) adviezen.push({ titel: "Maak je focus concreet", tekst: "Zet je focus als actie in je actieplan, met een moment in je agenda." });
  if (nu.balans <= 5) adviezen.push({ titel: "Bescherm je vrije tijd", tekst: "Kies één vast moment per week waarop je niet werkt, en houd dat vier weken vol." });
  if (nu.energie <= 5) adviezen.push({ titel: "Zoek je energiebronnen op", tekst: "Kijk in je ikigai wat je energie geeft en plan daar deze maand bewust tijd voor." });
  if (bijsturen) adviezen.push({ titel: "Stel een doel bij", tekst: "Maak het doel kleiner of kies een andere eerste stap. Bijsturen is geen falen." });
  if (bereikt) adviezen.push({ titel: "Vier wat je bereikt hebt", tekst: "Sta stil bij je bereikte doel en kies daarna rustig een nieuw doel." });
  if (!adviezen.length) adviezen.push({ titel: "Houd vast wat werkt", tekst: "Schrijf op wat je deze maand anders deed dan anders, zodat je het kunt herhalen." });
  return {
    bron: "regels",
    samenvatting: vorige
      ? `Je energie is ${trend("energie")} en je balans is ${trend("balans")}.`
      : `Je geeft je energie een ${nu.energie} en je balans een ${nu.balans}. Dit is je startpunt.`,
    sterk: bereikt ? `Je hebt ${bereikt === 1 ? "een doel" : `${bereikt} doelen`} bereikt.` : nu.goed ? "Je weet goed te benoemen wat er goed ging." : "Je neemt de tijd om stil te staan, en dat is al een stap.",
    aandacht: signaal === "goed" ? "" : nu.balans <= nu.energie ? "Je balans tussen werk en privé vraagt aandacht." : "Je energie vraagt aandacht.",
    adviezen: adviezen.slice(0, 3),
    signaal,
    gesprekReden: signaal === "gesprek" ? standaardReden(nu, vorige) : "",
    hulp: false,
  };
}

/**
 * Maakt de terugkoppeling bij een net opgeslagen reflectie en slaat die op. Met toestemming voor de digitale coach
 * en een API-sleutel leest Claude mee; anders, of als dat mislukt, volgen de vaste regels.
 */
export async function runReflectieAnalyse(user: { id: string; name: string; useAi: boolean }, reflectionId: string) {
  const alle = await getReflections(user.id, 7);
  const i = alle.findIndex((r) => r.id === reflectionId);
  if (i < 0) return;
  const nu = alle[i];
  const eerder = alle.slice(i + 1);
  let analyse: ReflectieAnalyse | null = null;
  if (user.useAi && aiLive()) {
    try {
      const doelen = (await getAssessment<DoelenData>(user.id, "doelen"))?.data ?? null;
      analyse = await analyseReflectieAI(user, nu, eerder, doelen);
    } catch (err) {
      console.error("[reflectie-analyse]", err);
    }
  }
  if (!analyse && user.useAi && !aiLive()) {
    // Demo zonder API-sleutel: de regels, maar gepresenteerd als terugkoppeling van de digitale coach.
    analyse = { ...analyseReflectieRegels(nu, eerder[0]), bron: "ai", coach: (await getCoachConfig()).naam };
  }
  await saveAnalyse(user.id, reflectionId, analyse ?? analyseReflectieRegels(nu, eerder[0]));
}
