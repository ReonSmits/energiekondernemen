"use server";

import { and, eq, gt, isNotNull, isNull } from "drizzle-orm";
import { z } from "zod";
import { encryptJson, sha256 } from "@/lib/crypto";
import { openAnswersSince } from "@/lib/feedback-mail";
import { db, schema } from "@/lib/db";
import { isComplete, type Answers } from "@/lib/instruments/likert";
import { profielItems } from "@/lib/instruments/profiel";

/** Tussentijds opslaan doen we niet (anoniem en zonder account); alleen het eindresultaat telt. */
export async function submitFeedback(token: string, raw: Answers, finish: boolean) {
  if (!finish) return { saved: false };
  const answers = z.record(z.string(), z.number().int().min(1).max(5)).parse(raw);
  if (!isComplete(profielItems, answers)) throw new Error("Onvolledig");
  const [row] = await db
    .update(schema.feedbackRequests)
    .set({ answers: encryptJson(answers), completedAt: new Date(), email: null, tokenEnc: null })
    .where(
      and(
        eq(schema.feedbackRequests.tokenHash, sha256(token)),
        isNull(schema.feedbackRequests.completedAt),
        gt(schema.feedbackRequests.expiresAt, new Date()),
      ),
    )
    .returning({ id: schema.feedbackRequests.id });
  if (!row) throw new Error("Link ongeldig");
  return { saved: true };
}


export async function submitOpenAnswers(token: string, _prev: { ok?: boolean; error?: string }, formData: FormData) {
  const waardering = String(formData.get("waardering") ?? "").trim().slice(0, 1000);
  const groei = String(formData.get("groei") ?? "").trim().slice(0, 1000);
  if (!waardering && !groei) return { error: "Vul minstens één van de twee vragen in, of sluit dit venster." };
  const [row] = await db
    .update(schema.feedbackRequests)
    .set({ openAnswers: encryptJson({ waardering, groei }) })
    .where(
      and(
        eq(schema.feedbackRequests.tokenHash, sha256(token)),
        isNotNull(schema.feedbackRequests.completedAt),
        isNull(schema.feedbackRequests.openAnswers),
        gt(schema.feedbackRequests.completedAt, openAnswersSince()),
      ),
    )
    .returning({ id: schema.feedbackRequests.id });
  if (!row) return { error: "Dit kan niet meer: de vragen zijn al beantwoord of de tijd is verstreken." };
  return { ok: true };
}
