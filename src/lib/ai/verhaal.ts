import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { VerhaalData } from "@/lib/instruments/verdieping";
import { AI_MODEL, anthropic, fallbackParams, getCoachConfig } from "./client";
import { buildCoachContext } from "./context";

const Verhaal = z.object({
  kop1: z.string(),
  kop2: z.string(),
  kernzin: z.string(),
  tegel: z.string(),
  badge: z.string(),
  verleden: z.string(),
  nu: z.string(),
  toekomst: z.string(),
  les: z.string(),
});

const INSTRUCTIE = `Schrijf een eerste versie van ‘Mijn verhaal’ voor de persoonlijke profielpagina van deze ondernemer, op basis van het profiel hieronder.

Regels:
- Schrijf in de ik-vorm, in eenvoudig Nederlands, met korte zinnen.
- Gebruik zoveel mogelijk de eigen woorden van de ondernemer uit het profiel.
- Geen marketingtaal en geen grote beloftes. Verzin niets: weet je iets niet, laat het veld dan leeg.
- Gebruik geen dubbele punten en geen gedachtestreepjes in de teksten.
- Krachtig, niet kwetsbaar: schrijf wat de ondernemer kiest en doet.
- Noem geen namen van partners, familie of bedrijven en geen gezondheidsinformatie.

Velden:
- kop1 en kop2: twee korte regels voor de grote kop, samen hoe de ondernemer zichzelf zou omschrijven (bijvoorbeeld ‘bouwer en’ en ‘verbinder’).
- kernzin: wie de ondernemer is en waar die voor gaat, één of twee zinnen.
- tegel: een tegelwijsheid van maximaal acht woorden.
- badge: drie kernwoorden in hoofdletters, gescheiden door een spatie, samen maximaal 30 tekens.
- verleden, nu, toekomst: elk een korte alinea van twee tot vier zinnen.
- les: het belangrijkste inzicht in één zin.`;

/** Laat de digitale coach een concept schrijven. De ondernemer past het daarna zelf aan. */
export async function draftVerhaal(userId: string, name: string): Promise<VerhaalData | null> {
  const [config, context] = await Promise.all([getCoachConfig(), buildCoachContext(userId, name)]);
  const response = await anthropic().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: betaZodOutputFormat(Verhaal) },
    system: [{ type: "text", text: config.system }],
    messages: [{ role: "user", content: `${INSTRUCTIE}\n\n${context}` }],
    ...fallbackParams(),
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const v = response.parsed_output;
  return { ...v, badge: v.badge.toUpperCase().slice(0, 30), tegel: v.tegel.slice(0, 80) };
}
