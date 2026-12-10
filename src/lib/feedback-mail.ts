import "server-only";
import { and, eq, gt, isNotNull, isNull, lt } from "drizzle-orm";
import { appUrl } from "./auth";
import { decrypt, encrypt, newToken, sha256 } from "./crypto";
import { db, schema } from "./db";
import { sendMail } from "./mail";

/** Zo lang is een uitnodiging geldig. De herinneringen vallen daarbinnen. */
export const FEEDBACK_DAYS = 21;
/** Automatische herinneringen: na zoveel dagen na de uitnodiging. */
export const REMINDER_DAYS = [7, 14] as const;
/** Geen automatische herinnering als er korter dan dit geleden al een (handmatige) herinnering is gestuurd. */
const MIN_GAP_DAYS = 3;
const DAY = 86_400_000;

type Request = typeof schema.feedbackRequests.$inferSelect;

/** De link van een uitnodiging. Bestaat de versleutelde link niet (oude uitnodiging), dan komt er een nieuwe. */
async function linkFor(req: Request, extend: boolean) {
  let token = req.tokenEnc ? decrypt(req.tokenEnc) : null;
  const set: Partial<Request> = {};
  if (!token) {
    token = newToken();
    set.tokenHash = sha256(token);
    set.tokenEnc = encrypt(token);
  }
  if (extend) set.expiresAt = new Date(Math.max(req.expiresAt.getTime(), Date.now() + 7 * DAY));
  if (Object.keys(set).length) await db.update(schema.feedbackRequests).set(set).where(eq(schema.feedbackRequests.id, req.id));
  return `${appUrl()}/feedback/${token}`;
}

export async function sendFeedbackReminder(req: Request, subject: { name: string; email: string }, kind: "handmatig" | 1 | 2) {
  if (!req.email) return false;
  const url = await linkFor(req, kind === "handmatig");
  const last = kind === 2;
  await sendMail({
    to: decrypt(req.email),
    subject: last ? `Laatste herinnering: ${subject.name} vraagt jouw feedback` : `Herinnering: ${subject.name} vraagt jouw feedback`,
    heading: last ? "Nog één week om je feedback te geven" : "Heb je even 5 minuten?",
    paragraphs: [
      `Beste ${req.name},`,
      `${subject.name} vroeg je onlangs om een korte vragenlijst in te vullen en zou je feedback erg waarderen. Het kost ongeveer 5 minuten en je antwoorden blijven anoniem.`,
      last ? "Dit is de laatste herinnering. Daarna sturen we je geen mail meer over deze vraag." : "Heb je het al ingevuld? Dan kun je deze mail negeren.",
    ],
    button: { label: "Geef feedback", url },
    namens: subject,
  });
  return true;
}

/**
 * Stuurt de automatische herinneringen: één na een week en één na twee weken, alleen aan wie nog niet heeft ingevuld.
 * Draait elk uur vanuit bootstrap.
 */
export async function sendDueFeedbackReminders() {
  const now = Date.now();
  const open = await db
    .select({ req: schema.feedbackRequests, name: schema.users.name, email: schema.users.email })
    .from(schema.feedbackRequests)
    .innerJoin(schema.users, eq(schema.feedbackRequests.userId, schema.users.id))
    .where(
      and(
        isNull(schema.feedbackRequests.completedAt),
        isNotNull(schema.feedbackRequests.email),
        isNotNull(schema.feedbackRequests.sentAt),
        gt(schema.feedbackRequests.expiresAt, new Date(now)),
        lt(schema.feedbackRequests.remindersSent, REMINDER_DAYS.length),
      ),
    );
  let sent = 0;
  for (const { req, name, email } of open) {
    const n = req.remindersSent; // 0 of 1
    const due = req.sentAt!.getTime() + REMINDER_DAYS[n] * DAY <= now;
    const recent = req.remindedAt && req.remindedAt.getTime() > now - MIN_GAP_DAYS * DAY;
    if (!due || recent) continue;
    // Eerst claimen, zodat een herinnering nooit dubbel gaat.
    const [claimed] = await db
      .update(schema.feedbackRequests)
      .set({ remindersSent: n + 1, remindedAt: new Date() })
      .where(and(eq(schema.feedbackRequests.id, req.id), eq(schema.feedbackRequests.remindersSent, n)))
      .returning({ id: schema.feedbackRequests.id });
    if (!claimed) continue;
    try {
      await sendFeedbackReminder(req, { name, email }, (n + 1) as 1 | 2);
      sent++;
    } catch (e) {
      console.error("[feedback] herinnering versturen mislukt", e);
    }
  }
  if (sent) console.info(`[feedback] ${sent} automatische herinnering(en) verstuurd`);
}

/** Wanneer de volgende automatische herinnering gaat, of null als er geen meer komt. */
export function nextReminder(req: Pick<Request, "sentAt" | "remindersSent" | "completedAt" | "expiresAt" | "email">) {
  if (req.completedAt || !req.email || !req.sentAt || req.remindersSent >= REMINDER_DAYS.length) return null;
  const at = new Date(req.sentAt.getTime() + REMINDER_DAYS[req.remindersSent] * DAY);
  return at < req.expiresAt ? at : null;
}

/** Na het invullen kan de feedbackgever nog een dag lang de twee open vragen beantwoorden. */
export const openAnswersSince = () => new Date(Date.now() - DAY);
