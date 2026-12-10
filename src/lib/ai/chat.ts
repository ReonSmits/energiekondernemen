import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type {
  BetaContentBlock,
  BetaMessageParam,
  BetaToolResultBlockParam,
  BetaToolUnion,
} from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { and, asc, count, eq, gte, max } from "drizzle-orm";
import { z } from "zod";
import { decryptJson, encrypt, encryptJson, sha256 } from "@/lib/crypto";
import { db, schema } from "@/lib/db";
import { AI_DAILY_LIMIT, AI_MODEL, anthropic, fallbackParams, getCoachConfig } from "./client";
import { buildCoachContext } from "./context";

type Row = typeof schema.coachMessages.$inferSelect;
type Stored = { role: "user" | "assistant" | "system"; content: BetaMessageParam["content"]; contextHash?: string };

export type ChatEvent =
  | { t: "text"; d: string }
  | { t: "action"; title: string }
  | { t: "done" }
  | { t: "error"; m: string };

export type ChatItem = { id: string; role: "user" | "assistant"; text: string; actions: string[] };

const AddAction = z.object({
  titel: z.string().min(3).max(200),
  toelichting: z.string().max(1000).optional(),
});

const tools: BetaToolUnion[] = [
  {
    name: "voeg_actie_toe",
    description:
      "Zet een concrete actie in het actieplan van de ondernemer. Alleen gebruiken als de ondernemer daar duidelijk mee instemt.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      properties: {
        titel: { type: "string", description: "Korte, concrete actie, bijvoorbeeld ‘Vrijdagmiddag 1 uur administratie plannen’." },
        toelichting: { type: "string", description: "Optioneel: waarom en hoe, in één of twee zinnen." },
      },
      required: ["titel"],
    },
  },
];

const decode = (r: Row) => decryptJson<Stored>(r.content)!;

async function loadRows(userId: string) {
  return db.select().from(schema.coachMessages).where(eq(schema.coachMessages.userId, userId)).orderBy(asc(schema.coachMessages.seq));
}

/** Gesprek voor de weergave: alleen tekst van de gebruiker en de coach, plus toegevoegde acties. */
export async function getConversation(userId: string): Promise<ChatItem[]> {
  const items: ChatItem[] = [];
  for (const row of await loadRows(userId)) {
    if (row.kind !== "chat") continue;
    const m = decode(row);
    if (m.role === "user") {
      items.push({ id: row.id, role: "user", text: typeof m.content === "string" ? m.content : "", actions: [] });
    } else if (m.role === "assistant" && Array.isArray(m.content)) {
      const blocks = m.content as BetaContentBlock[];
      const text = blocks.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n");
      const actions = blocks.flatMap((b) => (b.type === "tool_use" && b.name === "voeg_actie_toe" ? [String((b.input as { titel?: string }).titel ?? "")] : []));
      const prev = items.at(-1);
      // Een beurt met een tool-aanroep bestaat uit meerdere assistant-berichten: samenvoegen.
      if (prev?.role === "assistant") {
        prev.text = [prev.text, text].filter(Boolean).join("\n\n");
        prev.actions.push(...actions);
      } else items.push({ id: row.id, role: "assistant", text, actions });
    }
  }
  return items;
}

export async function clearConversation(userId: string) {
  await db.delete(schema.coachMessages).where(eq(schema.coachMessages.userId, userId));
}

export async function messagesToday(userId: string) {
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [r] = await db
    .select({ n: count() })
    .from(schema.coachMessages)
    .where(
      and(
        eq(schema.coachMessages.userId, userId),
        eq(schema.coachMessages.role, "user"),
        eq(schema.coachMessages.kind, "chat"),
        gte(schema.coachMessages.createdAt, since),
      ),
    );
  return r?.n ?? 0;
}

/**
 * Eén beurt van het gesprek. De geschiedenis wordt alleen aangevuld, nooit herschreven:
 * de API controleert dat eerdere denkblokken in hetzelfde gesprek ongewijzigd terugkomen,
 * en een gelijkblijvend begin maakt prompt caching mogelijk.
 */
export async function runCoachTurn(user: { id: string; name: string }, message: string, emit: (e: ChatEvent) => void) {
  if ((await messagesToday(user.id)) >= AI_DAILY_LIMIT) {
    emit({ t: "error", m: `Je hebt het maximum van ${AI_DAILY_LIMIT} berichten per dag bereikt. Morgen kun je weer verder.` });
    return;
  }
  const [config, rows, context] = await Promise.all([getCoachConfig(), loadRows(user.id), buildCoachContext(user.id, user.name)]);
  const [{ last }] = await db.select({ last: max(schema.coachMessages.seq) }).from(schema.coachMessages).where(eq(schema.coachMessages.userId, user.id));
  let seq = (last ?? 0) + 1;
  const history: BetaMessageParam[] = rows.map((r) => {
    const m = decode(r);
    return { role: m.role, content: m.content } as BetaMessageParam;
  });
  const lastContext = [...rows].reverse().find((r) => r.kind === "context");
  const contextHash = sha256(context);
  const newRows: { role: Stored["role"]; kind: string; stored: Stored }[] = [];
  const push = (role: Stored["role"], kind: string, content: Stored["content"], hash?: string) => {
    const stored: Stored = { role, content, ...(hash ? { contextHash: hash } : {}) };
    newRows.push({ role, kind, stored });
    history.push({ role, content } as BetaMessageParam);
  };

  push("user", "chat", message);
  // Het profiel gaat mee als systeembericht in het gesprek, alleen als het sinds de vorige keer is veranderd.
  if (!lastContext || decode(lastContext).contextHash !== contextHash) push("system", "context", context, contextHash);

  try {
    for (let round = 0; round < 4; round++) {
      if (round > 0) emit({ t: "text", d: "\n\n" }); // nieuwe alinea na een tool-aanroep
      const stream = anthropic().beta.messages.stream({
        model: AI_MODEL,
        max_tokens: 32000,
        output_config: { effort: "medium" },
        cache_control: { type: "ephemeral" },
        system: [{ type: "text", text: config.system, cache_control: { type: "ephemeral" } }],
        tools,
        messages: history,
        ...fallbackParams(),
      });
      stream.on("text", (d) => emit({ t: "text", d }));
      const msg = await stream.finalMessage();

      if (msg.stop_reason === "refusal") {
        emit({ t: "error", m: "Daar kan ik je helaas niet mee helpen. Bespreek dit met je eigen coach." });
        return; // niets opslaan: de beurt telt niet mee
      }
      const toolUses = msg.content.filter((b) => b.type === "tool_use");
      push("assistant", "chat", msg.content as BetaMessageParam["content"]);
      if (msg.stop_reason !== "tool_use" || toolUses.length === 0) break;

      const results: BetaToolResultBlockParam[] = [];
      for (const call of toolUses) {
        if (call.type !== "tool_use") continue;
        const parsed = call.name === "voeg_actie_toe" ? AddAction.safeParse(call.input) : null;
        if (!parsed?.success) {
          results.push({ type: "tool_result", tool_use_id: call.id, is_error: true, content: "Ongeldige invoer, probeer het opnieuw met een titel." });
          continue;
        }
        const { titel, toelichting } = parsed.data;
        await db.insert(schema.actions).values({
          userId: user.id,
          title: titel,
          description: toelichting ? encrypt(toelichting) : null,
          source: "digitale-coach",
        });
        emit({ t: "action", title: titel });
        results.push({ type: "tool_result", tool_use_id: call.id, content: "Actie toegevoegd aan het actieplan." });
      }
      push("user", "tool", results);
    }
    await db.insert(schema.coachMessages).values(
      newRows.map((r) => ({ userId: user.id, seq: seq++, role: r.role, kind: r.kind, content: encryptJson(r.stored) })),
    );
    emit({ t: "done" });
  } catch (err) {
    console.error("[digitale coach]", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
    const m =
      err instanceof Anthropic.RateLimitError
        ? "Het is even erg druk. Probeer het over een minuut opnieuw."
        : "Er ging iets mis bij de digitale coach. Probeer het later opnieuw.";
    emit({ t: "error", m });
  }
}
