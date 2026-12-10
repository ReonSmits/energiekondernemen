import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { AnthropicBeta } from "@anthropic-ai/sdk/resources/beta/beta";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { isDemo, isDemoUser } from "@/lib/demo";
import { DEFAULT_COACH_NAME, DEFAULT_COACH_PROMPT, renderPrompt } from "./prompt";

/** Echte AI: alleen als er een API-sleutel is ingesteld. */
export const aiLive = () => !!process.env.ANTHROPIC_API_KEY;
/**
 * De digitale coach staat aan met een API-sleutel. Zonder sleutel alleen in de demomodus en voor demo-accounts,
 * dan met vooraf geschreven antwoorden.
 */
export const aiEnabled = (user?: { email: string } | null) => aiLive() || isDemo() || isDemoUser(user);

export const AI_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
export const AI_DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 40);
/** Server-side fallback bij een weigering door de veiligheidsfilters. Zet AI_FALLBACKS=off om uit te zetten. */
const fallbacksOn = process.env.AI_FALLBACKS !== "off";
export const fallbackParams = (): { betas?: AnthropicBeta[]; fallbacks?: "default" } =>
  fallbacksOn ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {};

let client: Anthropic | null = null;
export function anthropic() {
  client ??= new Anthropic();
  return client;
}

export async function getSetting(key: string) {
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
}

export async function getCoachConfig() {
  const [name, prompt] = await Promise.all([getSetting("coach_name"), getSetting("coach_prompt")]);
  const naam = name || DEFAULT_COACH_NAME;
  const raw = prompt || DEFAULT_COACH_PROMPT;
  return { naam, rawPrompt: raw, system: renderPrompt(raw, naam), custom: !!prompt };
}
