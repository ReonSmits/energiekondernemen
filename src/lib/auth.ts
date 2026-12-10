import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { newToken, sha256 } from "./crypto";
import { db, schema } from "./db";
import type { User } from "./db/schema";
import { openPhaseKeys, phaseOfStep, type StepKey } from "./steps";

const SESSION_COOKIE = "eo_session";
const SESSION_DAYS = 30;
const LOGIN_TOKEN_MINUTES = 30;

export function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function createLoginToken(userId: string) {
  const token = newToken();
  await db.insert(schema.loginTokens).values({
    userId,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + LOGIN_TOKEN_MINUTES * 60_000),
  });
  return `${appUrl()}/auth/verify?token=${token}`;
}

/** Wisselt een eenmalige login-token in voor een sessie. */
export async function consumeLoginToken(token: string) {
  const [row] = await db
    .update(schema.loginTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(schema.loginTokens.tokenHash, sha256(token)),
        isNull(schema.loginTokens.usedAt),
        gt(schema.loginTokens.expiresAt, new Date()),
      ),
    )
    .returning();
  if (!row) return null;
  return createSession(row.userId);
}

/** Maakt een nieuwe sessie aan. Alleen gebruiken na een geldige inloglink, of in de demomodus. */
export async function createSession(userId: string) {
  const sessionToken = newToken();
  await db.insert(schema.sessions).values({
    id: sha256(sessionToken),
    userId,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
  });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  return { sessionToken, userId };
}

export async function setSessionCookie(sessionToken: string) {
  (await cookies()).set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: appUrl().startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  store.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date())));
  return row?.user ?? null;
});

/** Ingelogd, maar misschien nog niet akkoord met de privacyverklaring. Alleen voor de akkoordpagina zelf. */
export async function requireLogin() {
  const user = await getCurrentUser();
  if (!user) redirect("/inloggen");
  return user;
}

/**
 * Ingelogd en akkoord met de privacyverklaring. Wie via een uitnodiging binnenkomt, gaat bij de eerste keer
 * eerst langs /akkoord.
 */
export async function requireUser() {
  const user = await requireLogin();
  if (!user.consentAt) redirect("/akkoord");
  return user;
}

/** Voor een stap van de route: alleen als de coach de fase heeft opengezet. */
export async function requireStep(step: StepKey) {
  const user = await requireUser();
  if (!openPhaseKeys(user).includes(phaseOfStep(step))) redirect("/portal?fase=dicht");
  return user;
}

export async function requireCoach() {
  const user = await requireUser();
  if (user.role === "ondernemer") redirect("/portal");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/coach");
  return user;
}

/** Mag `viewer` de gegevens van ondernemer `subjectId` inzien? */
export async function canAccessClient(viewer: User, subjectId: string) {
  if (viewer.id === subjectId || viewer.role === "admin") return true;
  if (viewer.role !== "coach") return false;
  const [client] = await db.select().from(schema.users).where(eq(schema.users.id, subjectId));
  if (client?.coachId !== viewer.id) return false;
  // Na het traject kijkt de coach mee, tenzij de ondernemer dat zelf heeft uitgezet.
  return !client.trajectEndedAt || client.coachAfterTraject;
}

export async function audit(actorId: string | null, subjectId: string | null, action: string) {
  await db.insert(schema.auditLog).values({ actorId, subjectId, action });
}
