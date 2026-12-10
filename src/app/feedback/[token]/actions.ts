"use server";

import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { encryptJson, sha256 } from "@/lib/crypto";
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
    .set({ answers: encryptJson(answers), completedAt: new Date(), email: null })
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
