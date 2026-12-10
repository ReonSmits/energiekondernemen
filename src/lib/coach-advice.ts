import "server-only";
import { eq } from "drizzle-orm";
import { decryptJson } from "./crypto";
import { db, schema } from "./db";

/** Het eigen advies van de coach, in de woorden van de coach. Staat op de profielpagina van de ondernemer. */
export type CoachAdvies = {
  /** Een persoonlijke boodschap aan de ondernemer. */
  boodschap: string;
  /** Wat de coach in de ondernemer ziet: kwaliteiten en kracht. */
  kracht: string;
  /** Maximaal drie concrete adviezen. */
  adviezen: { titel: string; tekst: string }[];
};

export const emptyCoachAdvies: CoachAdvies = { boodschap: "", kracht: "", adviezen: [] };

export const hasCoachAdvies = (a: CoachAdvies | null | undefined): a is CoachAdvies =>
  !!a && !!(a.boodschap || a.kracht || a.adviezen.some((x) => x.titel || x.tekst));

export async function getCoachAdvice(userId: string) {
  const [row] = await db
    .select({ body: schema.coachAdvice.body, updatedAt: schema.coachAdvice.updatedAt, author: schema.users.name })
    .from(schema.coachAdvice)
    .leftJoin(schema.users, eq(schema.coachAdvice.authorId, schema.users.id))
    .where(eq(schema.coachAdvice.userId, userId));
  if (!row) return null;
  const advies = decryptJson<CoachAdvies>(row.body);
  return advies ? { advies, author: row.author ?? "Je coach", updatedAt: row.updatedAt } : null;
}
