import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { AI_MODEL, aiLive, anthropic, fallbackParams, getCoachConfig } from "./client";
import { buildCoachContext } from "./context";

/**
 * Schrijfhulp: de AI schrijft mee aan teksten die de ondernemer of de coach zelf moet schrijven.
 * Elk veld heeft een eigen opdracht. De invoer bestaat uit wat de schrijver zelf intikt (steekwoorden,
 * losse gedachten), de huidige tekst en wat de ondernemer eerder in de omgeving invulde (zoals bij het kompas).
 */
export type Wie = "ondernemer" | "coach";
type Veld = { wie: Wie; wat: string; lengte: string; voorbeeld: string };

export const velden = {
  // Ondernemer
  "intake.uitdaging": {
    wie: "ondernemer",
    wat: "de grootste uitdaging waar ik als ondernemer nu tegenaan loop",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Alles komt op mijn bord terecht. Ik werk te veel uren en houd te weinig tijd over voor de toekomst van mijn bedrijf.",
  },
  "intake.ambitie": {
    wie: "ondernemer",
    wat: "mijn ambitie: waar ik over een jaar of drie wil staan met mijn bedrijf en mezelf",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Over drie jaar draait mijn bedrijf ook zonder mij een week door. Ik werk vier dagen en doe vooral het werk waar ik energie van krijg.",
  },
  "intake.doelCoaching": {
    wie: "ondernemer",
    wat: "wat de coaching mij moet opleveren",
    lengte: "twee of drie zinnen",
    voorbeeld: "Ik wil weer overzicht en rust. En een plan waar ik in geloof, zodat ik keuzes durf te maken.",
  },
  "kernwaarden.betekenis": {
    wie: "ondernemer",
    wat: "wat deze kernwaarde voor mij betekent",
    lengte: "twee of drie zinnen",
    voorbeeld: "Voor mij betekent dit dat ik doe wat ik zeg. Mensen kunnen op me rekenen, ook als het tegenzit.",
  },
  "kernwaarden.gedrag": {
    wie: "ondernemer",
    wat: "hoe ik deze kernwaarde terugzie in mijn dagelijks handelen, met concreet gedrag in werk en privé",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Ik bel een klant zelf als iets misgaat, ook als het ongemakkelijk is. Thuis kom ik afspraken na, ook de kleine.",
  },
  "kernwaarden.kompas": {
    wie: "ondernemer",
    wat: "mijn persoonlijke kompas: hoe ik mijn kernwaarden laat zien in mijn leven en mijn bedrijf. Per kernwaarde wat ik doe, in gedrag. Geen woorden maar daden",
    lengte: "120 tot 250 woorden, in korte alinea's",
    voorbeeld: "Ik laat me leiden door kwaliteit, autonomie en familie.\n\nKwaliteit: ik lever werk af waar ik zelf trots op ben, en ik zeg nee tegen klussen waarvoor ik geen tijd heb om ze goed te doen.",
  },
  "ikigai.deel": {
    wie: "ondernemer",
    wat: "mijn antwoord op dit deel van mijn leiderschap-ikigai",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Ik ben goed in overzicht houden en mensen op de juiste plek zetten. Klanten zeggen dat ik rust breng in een chaotisch project.",
  },
  "ikigai.impact": {
    wie: "ondernemer",
    wat: "de impact die ik als leider wil hebben op mijn team, mijn klanten en mijn omgeving",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Ik wil een plek maken waar vakmensen trots op hun werk zijn en zelf beslissingen durven te nemen.",
  },
  "drieluik.tekst": {
    wie: "ondernemer",
    wat: "de betekenis van dit deel van mijn drieluik: wat de beelden voor mij zeggen en wat ik ervan meeneem",
    lengte: "drie tot vijf zinnen",
    voorbeeld: "De werkplaats van mijn vader leerde me dat vakmanschap tijd kost. Dat neem ik mee, maar ik wil niet zo hard werken als hij deed.",
  },
  "levenswiel.volgendeStap": {
    wie: "ondernemer",
    wat: "mijn volgende stap: één concrete verandering die ik de komende weken maak om mijn levenswiel in balans te brengen",
    lengte: "één of twee zinnen",
    voorbeeld: "Elke week een vaste avond vrij en twee keer sporten, te beginnen deze week.",
  },
  "doelen.waarom": {
    wie: "ondernemer",
    wat: "waarom dit doel belangrijk voor mij is: wat het me oplevert en waarom nu",
    lengte: "één of twee zinnen",
    voorbeeld: "Als ik dit niet nu aanpak, blijf ik dweilen met de kraan open. Het geeft me tijd voor mijn gezin.",
  },
  "plan.sectie": {
    wie: "ondernemer",
    wat: "dit onderdeel van mijn Persoonlijk Ondernemers Plan",
    lengte: "drie tot zes zinnen",
    voorbeeld: "Mijn missie is vakwerk leveren met een team dat zelfstandig werkt, voor klanten die kwaliteit waarderen.",
  },
  "verhaal.kop1": {
    wie: "ondernemer",
    wat: "regel 1 van de grote kop op mijn profielpagina: het begin van hoe ik mezelf omschrijf, eindigend op ‘en’",
    lengte: "twee of drie woorden, hooguit 30 tekens, zonder punt",
    voorbeeld: "bouwer en",
  },
  "verhaal.kop2": {
    wie: "ondernemer",
    wat: "regel 2 van de grote kop op mijn profielpagina, die regel 1 afmaakt",
    lengte: "één of twee woorden, hooguit 30 tekens, zonder punt",
    voorbeeld: "verbinder",
  },
  "verhaal.kernzin": {
    wie: "ondernemer",
    wat: "mijn kernzin: wie ik ben en waar ik voor ga",
    lengte: "één zin, hooguit 25 woorden",
    voorbeeld: "Ik maak ruimtes waar mensen graag zijn, met een team dat trots is op zijn vak.",
  },
  "verhaal.tegel": {
    wie: "ondernemer",
    wat: "mijn tegelwijsheid: mijn drive in een paar woorden",
    lengte: "hooguit acht woorden, zonder punt",
    voorbeeld: "Eerst richting dan snelheid",
  },
  "verhaal.badge": {
    wie: "ondernemer",
    wat: "drie kernwoorden over mij, in hoofdletters, gescheiden door een spatie",
    lengte: "precies drie woorden, samen hooguit 30 tekens",
    voorbeeld: "KWALITEIT VRIJHEID FAMILIE",
  },
  "verhaal.verleden": {
    wie: "ondernemer",
    wat: "waar ik vandaan kom als ondernemer: hoe ik begon en wat mij vormde",
    lengte: "een korte alinea van twee tot vier zinnen",
    voorbeeld: "Ik begon twaalf jaar geleden alleen, in een kleine werkplaats. Ik deed alles zelf en leerde vooral door te doen.",
  },
  "verhaal.nu": {
    wie: "ondernemer",
    wat: "waar ik nu sta als ondernemer en welke keuze ik nu maak",
    lengte: "een korte alinea van twee tot vier zinnen",
    voorbeeld: "Mijn bedrijf groeit en ik heb een team van zeven mensen. Ik kies er nu voor om los te laten.",
  },
  "verhaal.toekomst": {
    wie: "ondernemer",
    wat: "waar ik naartoe wil: hoe het eruitziet als het goed gaat",
    lengte: "een korte alinea van twee tot vier zinnen",
    voorbeeld: "Over drie jaar ontwerp en stuur ik. Mijn team bouwt zelfstandig topwerk.",
  },
  "verhaal.les": {
    wie: "ondernemer",
    wat: "het belangrijkste inzicht uit mijn traject, als citaat",
    lengte: "één korte zin",
    voorbeeld: "Rust is ook werk.",
  },
  "reflectie.focus": {
    wie: "ondernemer",
    wat: "waar ik me de komende maand op richt: één of twee concrete dingen",
    lengte: "één of twee zinnen",
    voorbeeld: "De vacature online zetten en één prijs voor standaardwerk herzien.",
  },
  // Coach
  "coach.boodschap": {
    wie: "coach",
    wat: "een persoonlijke boodschap van de coach aan de ondernemer, in de jij-vorm, warm en eerlijk",
    lengte: "drie tot vijf zinnen",
    voorbeeld: "Wat een stappen heb je gezet, Sanne. Je durft los te laten en dat zie ik terug in je team.",
  },
  "coach.kracht": {
    wie: "coach",
    wat: "de kwaliteiten en kracht die de coach in de ondernemer ziet, ook als die ze zelf nog niet ziet, in de jij-vorm",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Je hebt een scherp oog voor kwaliteit en mensen vertrouwen je. Je bent een bouwer, niet alleen van huizen maar ook van een team.",
  },
  "coach.advies": {
    wie: "coach",
    wat: "de uitleg bij dit advies van de coach: waarom het belangrijk is en hoe de ondernemer het aanpakt, in de jij-vorm",
    lengte: "drie tot vijf zinnen",
    voorbeeld: "Je kantoordag werkt. Bescherm hem ook als het druk is: plan er geen klantwerk in en zet je telefoon die ochtend uit.",
  },
  "coach.bericht": {
    wie: "coach",
    wat: "een kort bericht van de coach aan de ondernemer, in de jij-vorm",
    lengte: "twee tot vier zinnen",
    voorbeeld: "Fijn gesprek vandaag. Probeer de komende twee weken je kantoordag echt vast te houden. Ik ben benieuwd hoe het gaat.",
  },
  "coach.actie": {
    wie: "coach",
    wat: "een korte toelichting bij deze actie voor de ondernemer: wat precies en hoe te beginnen, in de jij-vorm",
    lengte: "één tot drie zinnen",
    voorbeeld: "Doe dit voor half mei, dan kan iedereen plannen. Begin met een rondje langs het team.",
  },
} satisfies Record<string, Veld>;

export type VeldKey = keyof typeof velden;
export const isVeld = (k: string): k is VeldKey => k in velden;

export const modi = {
  nieuw: "Schrijf een eerste versie.",
  verbeter: "Verbeter de huidige tekst: helderder en vloeiender, met dezelfde inhoud en zoveel mogelijk dezelfde woorden.",
  korter: "Maak de huidige tekst korter en krachtiger, zonder belangrijke inhoud weg te laten.",
  concreter: "Maak de huidige tekst concreter: met gedrag, voorbeelden of een eerste stap in plaats van algemene woorden.",
} as const;
export type Modus = keyof typeof modi;

const Uit = z.object({ tekst: z.string() });

const REGELS = `Regels:
- Eenvoudig Nederlands, korte zinnen, geen marketingtaal en geen grote beloftes.
- Gebruik zoveel mogelijk de eigen woorden van de ondernemer uit het profiel en de invoer.
- Verzin geen feiten. Weet je iets niet, schrijf dan algemener of laat het weg.
- Geen dubbele punten om zinnen te beginnen en geen gedachtestreepjes.
- Geen medische, psychologische, juridische of fiscale adviezen, en geen gezondheidsinformatie.
- Geef alleen de tekst zelf terug, zonder aanhef of uitleg erbij.`;

const COACH_SYSTEEM = `Je helpt een ondernemerscoach van Energiek Ondernemen met het schrijven van teksten voor een ondernemer die hij of zij begeleidt.
Energiek Ondernemen helpt ondernemers die in een dip zitten, vastlopen of (deels) arbeidsongeschikt zijn. De coach schrijft persoonlijk, warm en eerlijk, en spreekt de ondernemer aan met je.
Je schrijft een concept; de coach past het daarna zelf aan.`;

export type SchrijfVraag = {
  veld: VeldKey;
  modus: Modus;
  /** Wat de schrijver zelf intikt: steekwoorden of losse gedachten. */
  invoer: string;
  /** De tekst die nu in het veld staat. */
  huidig: string;
  /** Waar het over gaat, bijvoorbeeld de naam van een kernwaarde of de vraag bij een onderdeel. */
  onderwerp: string;
};

/** Schrijft een tekst met Claude. Geeft null bij een weigering. */
export async function schrijfMee(subject: { id: string; name: string }, vraag: SchrijfVraag, metProfiel = true): Promise<string | null> {
  const v: Veld = velden[vraag.veld];
  const [config, context] = await Promise.all([
    getCoachConfig(),
    metProfiel ? buildCoachContext(subject.id, subject.name) : `Voornaam: ${subject.name.split(" ")[0]}. Het profiel is niet gedeeld.`,
  ]);
  const opdracht = [
    v.wie === "ondernemer"
      ? `Help de ondernemer met het schrijven van ${v.wat}. Schrijf in de ik-vorm, als de ondernemer zelf.`
      : `Schrijf ${v.wat}.`,
    vraag.onderwerp && `Het gaat over: ${vraag.onderwerp}`,
    `Lengte: ${v.lengte}.`,
    `Opdracht: ${modi[vraag.modus]}`,
    REGELS,
    vraag.invoer && `# Wat de ${v.wie === "coach" ? "coach" : "ondernemer"} zelf als invoer geeft\n${vraag.invoer}`,
    vraag.huidig && `# De huidige tekst in het veld\n${vraag.huidig}`,
    `# Profiel van de ondernemer\n${context}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  const response = await anthropic().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 8000,
    output_config: { effort: "low", format: betaZodOutputFormat(Uit) },
    system: [{ type: "text", text: v.wie === "coach" ? COACH_SYSTEEM : config.system }],
    messages: [{ role: "user", content: opdracht }],
    ...fallbackParams(),
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  return response.parsed_output.tekst.trim();
}

/** Zonder API-sleutel (demo): een voorbeeld dat de invoer zichtbaar meeneemt. */
export function schrijfMeeDemo(vraag: SchrijfVraag): string {
  const v: Veld = velden[vraag.veld];
  const woorden = vraag.invoer
    .split(/[,;\n]+/)
    .map((w) => w.trim())
    .filter(Boolean);
  if (vraag.modus !== "nieuw" && vraag.huidig) {
    const zinnen = vraag.huidig.split(/(?<=[.!?])\s+/).filter(Boolean);
    return vraag.modus === "korter" ? zinnen.slice(0, Math.max(1, Math.ceil(zinnen.length / 2))).join(" ") : vraag.huidig.trim();
  }
  if (!woorden.length) return v.voorbeeld;
  // Korte velden: geen hele zin, maar iets dat in het veld past.
  if (vraag.veld === "verhaal.badge") return woorden.join(" ").split(/\s+/).slice(0, 3).join(" ").toUpperCase().slice(0, 30);
  if (vraag.veld === "verhaal.tegel") return (woorden[0].charAt(0).toUpperCase() + woorden.slice(0, 2).join(" en ").slice(1)).slice(0, 80);
  if (vraag.veld === "verhaal.kop1") return `${woorden[0].toLowerCase()} en`.slice(0, 30);
  if (vraag.veld === "verhaal.kop2") return (woorden[1] ?? woorden[0]).toLowerCase().slice(0, 30);
  const lijst = woorden.length > 1 ? `${woorden.slice(0, -1).join(", ")} en ${woorden.at(-1)}` : woorden[0];
  return v.wie === "coach"
    ? `Wat ik zie: ${lijst}. ${v.voorbeeld}`
    : `Voor mij draait het om ${lijst.toLowerCase()}. ${v.voorbeeld}`;
}

export const schrijfhulpLive = aiLive;
