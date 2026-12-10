import "server-only";
import { eq, max } from "drizzle-orm";
import { encrypt, encryptJson } from "@/lib/crypto";
import { getAssessment, loadAnalysis } from "@/lib/data";
import { db, schema } from "@/lib/db";
import type { DrieluikData, IkigaiData, VerhaalData } from "@/lib/instruments/verdieping";
import type { KernwaardenData } from "@/lib/instruments/kernwaarden";
import { styles } from "@/lib/instruments/profiel";
import { qsThemes, signal } from "@/lib/instruments/quickscan";
import { AI_DAILY_LIMIT } from "./client";
import { messagesToday, type ChatEvent } from "./chat";

// Digitale coach zonder AI, voor de demomodus zonder API-sleutel. Kiest een vooraf geschreven
// antwoord op basis van trefwoorden en vult dat aan met gegevens uit het profiel. De opslag is
// dezelfde als bij de echte coach, zodat het gesprek er hetzelfde uitziet.

type Profiel = { voornaam: string; stijl: string | null; waarde: string | null; rood: string[]; doel: string | null };

async function profiel(userId: string, name: string): Promise<Profiel> {
  const [analysis, doelen] = await Promise.all([loadAnalysis(userId, name), getAssessment<{ ondernemer?: { ditKwartaal?: string } }>(userId, "doelen")]);
  const rood = analysis.quickscan
    ? (Object.entries(analysis.quickscan) as [keyof typeof qsThemes, number][]).filter(([, s]) => signal(s) === "rood").map(([k]) => qsThemes[k].short.toLowerCase())
    : [];
  return {
    voornaam: name.split(" ")[0],
    stijl: analysis.profiel ? styles[analysis.profiel.dominant].name : null,
    waarde: analysis.kernwaarden?.core[0]?.toLowerCase() ?? null,
    rood,
    doel: doelen?.data.ondernemer?.ditKwartaal || null,
  };
}

const lijst = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} en ${items.at(-1)}` : items[0]);

type Antwoord = { tekst: string; actie?: string };

function kiesAntwoord(bericht: string, p: Profiel): Antwoord {
  const m = bericht.toLowerCase();
  if (/113|zelfmoord|zelfdoding|niet meer leven|er een eind aan/.test(m)) {
    return {
      tekst: `${p.voornaam}, wat fijn dat je dit deelt. Hier ben ik niet de juiste hulp voor. Praat er alsjeblieft vandaag nog over met iemand: bel **113** of gratis **0800-0113**, of chat via 113.nl. Bij direct gevaar bel je **112**.\n\nLaat het ook je eigen coach weten. Je hoeft dit niet alleen te doen.`,
    };
  }
  if (/actie|zet .*(in|erin)|toevoegen|ja,? graag|doe maar/.test(m)) {
    const titel = "Vrijdag 30 minuten terugkijken op de week";
    return {
      tekst: `Goed plan. Ik zet een kleine, haalbare actie in je actieplan: **${titel}**. Je kunt hem daar aanpassen of afvinken.\n\nWat wil je volgende vrijdag als eerste bekijken?`,
      actie: titel,
    };
  }
  if (/moe|energie|stress|druk|uitgeput|slaap|op\b|burn/.test(m)) {
    return {
      tekst: `Dat klinkt zwaar, ${p.voornaam}.${p.rood.includes("energie") || p.rood.includes("balans") ? " Je QuickScan liet dat ook al zien." : ""}\n\nEnergie komt vaak terug via kleine, vaste momenten. Wat is één ding dat je deze week kunt laten liggen of uit handen kunt geven?\n\nMerk je dat het al langer zo is, of slaap je slecht? Bespreek het dan ook met je huisarts en je eigen coach.`,
    };
  }
  if (/team|personeel|medewerker|delegeren|loslaten|overlaten|uit handen/.test(m)) {
    return {
      tekst: `Loslaten is voor veel ondernemers het lastigste stuk.${p.waarde ? ` Zeker als **${p.waarde}** een van je kernwaarden is.` : ""}\n\nBegin klein: kies één taak die een ander voor 80 procent net zo goed kan, en spreek af hoe jullie het samen nalopen. Welke taak komt als eerste in je op?`,
    };
  }
  if (/geld|prijs|tarief|marge|omzet|financ|rekening|kosten/.test(m)) {
    return {
      tekst: `Goed dat je hier naar kijkt.${p.rood.includes("financiën") ? " Je QuickScan liet bij financiën een rood signaal zien." : ""}\n\nEen eerste stap die vaak veel oplevert: per opdracht nacalculeren wat je er echt aan verdient. Dan zie je snel waar je prijzen omhoog kunnen.\n\nVoor een begroting of financieringsvraag is je boekhouder of je eigen coach de beste gesprekspartner. Wat wil jij als eerste weten?`,
    };
  }
  if (/doel|plan|toekomst|droom|ambitie|richting/.test(m)) {
    return {
      tekst: p.doel
        ? `Je doel voor dit kwartaal is: **${p.doel}**. Hoe staat het daarmee, op een schaal van 1 tot 10?\n\nEn wat zou er nodig zijn om er één punt bij te krijgen?`
        : `Een goed doel is klein genoeg om deze maand te beginnen en groot genoeg om je te laten bewegen. De stap **Doelen** helpt je om het SMARTI te maken.\n\nAls je over een jaar terugkijkt, waar ben je dan het meest trots op?`,
    };
  }
  if (/begin|start|hoe werkt|wat kun|wie ben|hallo|hoi|hey/.test(m)) {
    return {
      tekst: `Hoi ${p.voornaam}! Ik ben je digitale coach. Ik ken je profiel${p.stijl ? `: je bent een echte **${p.stijl}**` : ""}${p.rood.length ? ` en je QuickScan kleurt rood bij ${lijst(p.rood)}` : ""}.\n\nIk stel vragen en help je van inzicht naar een kleine volgende stap. Waar wil je het vandaag over hebben?`,
    };
  }
  return {
    tekst: `Dank je, ${p.voornaam}. Als ik het goed begrijp, houdt dit je bezig. Wat maakt het voor jou belangrijk?\n\nEn wat zou een eerste kleine stap zijn die je deze week kunt zetten?`,
  };
}

const wacht = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runDemoTurn(user: { id: string; name: string }, message: string, emit: (e: ChatEvent) => void) {
  if ((await messagesToday(user.id)) >= AI_DAILY_LIMIT) {
    emit({ t: "error", m: `Je hebt het maximum van ${AI_DAILY_LIMIT} berichten per dag bereikt. Morgen kun je weer verder.` });
    return;
  }
  const antwoord = kiesAntwoord(message, await profiel(user.id, user.name));
  await wacht(400);
  for (const deel of antwoord.tekst.match(/\S+\s*/g) ?? []) {
    emit({ t: "text", d: deel });
    await wacht(25);
  }

  const rows: { role: string; kind: string; content: unknown }[] = [{ role: "user", kind: "chat", content: message }];
  if (antwoord.actie) {
    const id = `toolu_demo_${Date.now()}`;
    await db.insert(schema.actions).values({ userId: user.id, title: antwoord.actie, source: "digitale-coach", description: encrypt("Toegevoegd door de digitale coach (demo).") });
    emit({ t: "action", title: antwoord.actie });
    rows.push(
      { role: "assistant", kind: "chat", content: [{ type: "text", text: antwoord.tekst }, { type: "tool_use", id, name: "voeg_actie_toe", input: { titel: antwoord.actie } }] },
      { role: "user", kind: "tool", content: [{ type: "tool_result", tool_use_id: id, content: "Actie toegevoegd aan het actieplan." }] },
    );
  } else {
    rows.push({ role: "assistant", kind: "chat", content: [{ type: "text", text: antwoord.tekst }] });
  }
  const [{ last }] = await db.select({ last: max(schema.coachMessages.seq) }).from(schema.coachMessages).where(eq(schema.coachMessages.userId, user.id));
  let seq = (last ?? 0) + 1;
  await db.insert(schema.coachMessages).values(rows.map((r) => ({ userId: user.id, seq: seq++, role: r.role, kind: r.kind, content: encryptJson({ role: r.role, content: r.content }) })));
  emit({ t: "done" });
}

/** Eerste versie van ‘Mijn verhaal’ zonder AI: samengesteld uit wat de ondernemer al heeft ingevuld. */
export async function draftVerhaalDemo(userId: string): Promise<VerhaalData> {
  const [kw, ikigai, drieluik] = await Promise.all([
    getAssessment<KernwaardenData>(userId, "kernwaarden"),
    getAssessment<IkigaiData>(userId, "ikigai"),
    getAssessment<DrieluikData>(userId, "drieluik"),
  ]);
  const core = kw?.data.core ?? [];
  const z = drieluik?.data.zakelijk;
  return {
    kop1: "ondernemer met",
    kop2: core[0]?.toLowerCase() ?? "lef",
    kernzin: ikigai?.data.impact || ikigai?.data.kern || "",
    tegel: "Eerst richting dan snelheid",
    badge: core.slice(0, 3).join(" ").toUpperCase().slice(0, 30),
    verleden: z?.verleden.tekst ?? "",
    nu: z?.heden.tekst ?? "",
    toekomst: z?.toekomst.tekst ?? "",
    les: "",
  };
}
