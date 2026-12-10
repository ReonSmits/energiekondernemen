import "server-only";
import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { appUrl } from "@/lib/auth";
import { db, schema } from "@/lib/db";

// Een gedeelde profielpagina staat op /profiel/<slug> en vraagt om een wachtwoord dat de ondernemer zelf kiest.
// Na het juiste wachtwoord krijgt de bezoeker een cookie dat alleen voor die link geldt en 12 uur werkt.

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const MIN_PASSWORD = 6;
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;
export const ACCESS_HOURS = 12;
export const SHARE_COOKIE = "eo_profiel";

export type Share = typeof schema.profileShares.$inferSelect;

export const newSlug = () => randomBytes(12).toString("base64url");
export const shareUrl = (slug: string) => `${appUrl()}/profiel/${slug}`;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 32);
  return ["scrypt", salt.toString("base64"), hash.toString("base64")].join("$");
}

export async function verifyPassword(password: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

export async function getShareBySlug(slug: string) {
  if (!/^[A-Za-z0-9_-]{16}$/.test(slug)) return null;
  const [share] = await db.select().from(schema.profileShares).where(eq(schema.profileShares.slug, slug));
  if (!share || (share.expiresAt && share.expiresAt < new Date())) return null;
  return share;
}

export async function getShareForUser(userId: string) {
  const [share] = await db.select().from(schema.profileShares).where(eq(schema.profileShares.userId, userId));
  return share ?? null;
}

// ---------- Toegangscookie ----------

function signingKey() {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw) throw new Error("APP_ENCRYPTION_KEY ontbreekt");
  return createHash("sha256").update(`profiel-delen:${raw}`).digest();
}

const sign = (payload: string) => createHmac("sha256", signingKey()).update(payload).digest("base64url");

/** Het cookie geldt voor deze link en dit wachtwoord: een nieuw wachtwoord of een nieuwe link maakt het ongeldig. */
export async function grantAccess(share: Share) {
  const exp = Date.now() + ACCESS_HOURS * 3_600_000;
  const payload = `${share.id}.${share.passwordVersion}.${exp}`;
  (await cookies()).set(SHARE_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: appUrl().startsWith("https://"),
    sameSite: "lax",
    path: `/profiel/${share.slug}`,
    maxAge: ACCESS_HOURS * 3600,
  });
}

export async function hasAccess(share: Share) {
  const value = (await cookies()).get(SHARE_COOKIE)?.value;
  if (!value) return false;
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  const [id, version, exp, mac] = parts;
  const expected = sign(`${id}.${version}.${exp}`);
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
  return id === share.id && Number(version) === share.passwordVersion && Number(exp) > Date.now();
}
