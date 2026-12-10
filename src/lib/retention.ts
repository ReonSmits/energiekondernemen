import "server-only";
import { and, isNotNull, isNull, lt } from "drizzle-orm";
import { db, schema } from "@/lib/db";

// Opruimen van gegevens die verlopen zijn (AVG: opslagbeperking). Draait bij de start en daarna elke dag.
// Accounts zelf worden nooit automatisch verwijderd: dat doet de ondernemer zelf of een beheerder.
const DAY = 86_400_000;
/** Verlopen deellinks blijven nog zo lang zichtbaar voor de eigenaar, daarna worden ze verwijderd. */
export const SHARE_GRACE_DAYS = 30;

export async function cleanUp() {
  const now = Date.now();
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date(now)));
  await db.delete(schema.loginTokens).where(lt(schema.loginTokens.expiresAt, new Date(now - DAY)));
  await db.delete(schema.profileShares).where(lt(schema.profileShares.expiresAt, new Date(now - SHARE_GRACE_DAYS * DAY)));
  // 360° feedback die niet is ingevuld: het e-mailadres van de genodigde wissen zodra de link verloopt.
  await db
    .update(schema.feedbackRequests)
    .set({ email: null, tokenEnc: null })
    .where(and(isNull(schema.feedbackRequests.completedAt), isNotNull(schema.feedbackRequests.email), lt(schema.feedbackRequests.expiresAt, new Date(now))));
}
