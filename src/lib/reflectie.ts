import "server-only";
import { and, desc, eq, isNull, lt, or } from "drizzle-orm";
import { appUrl } from "./auth";
import { decryptJson } from "./crypto";
import { db, schema } from "./db";
import type { Perspectief } from "./instruments/verdieping";
import { sendMail } from "./mail";

/** Een persoonlijke reflectie: kort terugkijken en vooruitkijken. Tijdens én na het traject. */
export type Reflectie = {
  /** Hoe energiek voel je je? 1 tot 10. */
  energie: number;
  /** Hoe is de balans tussen werk en privé? 1 tot 10. */
  balans: number;
  goed: string;
  geleerd: string;
  focus: string;
  /** Hoe staan je drie doelen ervoor? */
  doelen: Partial<Record<Perspectief, DoelStatus>>;
};

export const doelStatussen = [
  { key: "op-koers", label: "Op koers" },
  { key: "bijsturen", label: "Bijsturen" },
  { key: "bereikt", label: "Bereikt" },
] as const;
export type DoelStatus = (typeof doelStatussen)[number]["key"];

export const REFLECT_DAYS = 30;

export async function getReflections(userId: string, limit = 24) {
  const rows = await db
    .select()
    .from(schema.reflections)
    .where(eq(schema.reflections.userId, userId))
    .orderBy(desc(schema.reflections.createdAt))
    .limit(limit);
  return rows.flatMap((r) => {
    const data = decryptJson<Reflectie>(r.body);
    return data ? [{ id: r.id, createdAt: r.createdAt, ...data }] : [];
  });
}

/**
 * Maandelijkse herinnering voor wie die zelf heeft aangezet: als de laatste reflectie (of herinnering)
 * meer dan een maand geleden is. Wordt elk uur bekeken.
 */
export async function sendDueReflectReminders() {
  const grens = new Date(Date.now() - REFLECT_DAYS * 86_400_000);
  const users = await db
    .select()
    .from(schema.users)
    .where(
      and(
        eq(schema.users.reflectReminder, true),
        or(isNull(schema.users.reflectRemindedAt), lt(schema.users.reflectRemindedAt, grens)),
      ),
    );
  let n = 0;
  for (const u of users) {
    const [last] = await db
      .select({ at: schema.reflections.createdAt })
      .from(schema.reflections)
      .where(eq(schema.reflections.userId, u.id))
      .orderBy(desc(schema.reflections.createdAt))
      .limit(1);
    if (last && last.at > grens) continue;
    // Eerst vastleggen, dan mailen: zo gaat een herinnering nooit twee keer.
    const claimed = await db
      .update(schema.users)
      .set({ reflectRemindedAt: new Date() })
      .where(
        and(
          eq(schema.users.id, u.id),
          u.reflectRemindedAt ? eq(schema.users.reflectRemindedAt, u.reflectRemindedAt) : isNull(schema.users.reflectRemindedAt),
        ),
      )
      .returning({ id: schema.users.id });
    if (!claimed.length) continue;
    await sendMail({
      to: u.email,
      subject: "Tijd voor je maandelijkse reflectie",
      heading: `Hoi ${u.name.split(" ")[0]}, hoe gaat het nu?`,
      paragraphs: [
        "Neem tien minuten voor jezelf. Hoe is je energie, hoe staan je doelen ervoor en waar wil je je de komende maand op richten?",
        "Je reflecties zie je terug in je persoonlijke omgeving, zodat je ziet hoe je groeit.",
      ],
      button: { label: "Naar mijn reflectie", url: `${appUrl()}/portal/reflectie` },
    });
    n++;
  }
  if (n) console.info(`[reflectie] ${n} herinnering(en) verstuurd`);
}
