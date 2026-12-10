import "server-only";
import { createHash } from "node:crypto";
import { createChallenge, verifySolution } from "altcha-lib/v1";

/**
 * Botbescherming met ALTCHA: een proof-of-work die de browser van de bezoeker oplost.
 * Draait volledig op onze eigen server: geen externe dienst, geen cookies en geen tracking,
 * dus geen cookiemelding en geen extra verwerker nodig (anders dan bij reCAPTCHA).
 */

export type Challenge = { algorithm: string; challenge: string; maxnumber?: number; salt: string; signature: string };
export type Solution = { algorithm: string; challenge: string; number: number; salt: string; signature: string };

const VALID_MINUTES = 10;

function hmacKey() {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw) throw new Error("APP_ENCRYPTION_KEY ontbreekt");
  // Een eigen sleutel afgeleid van de app-sleutel, zodat die nergens anders voor gebruikt wordt.
  return createHash("sha256").update(`captcha:${raw}`).digest("hex");
}

/** Hoe hoger, hoe langer de browser rekent: voor de contactgegevens een fractie van een seconde, voor het formulier iets meer. */
export async function newChallenge(maxNumber = 50_000): Promise<Challenge> {
  return createChallenge({ hmacKey: hmacKey(), maxNumber, expires: new Date(Date.now() + VALID_MINUTES * 60_000) });
}

// Elke oplossing werkt één keer. Gebruikte handtekeningen houden we vast tot de opgave verlopen is.
const used = new Map<string, number>();

export async function checkSolution(input: unknown): Promise<boolean> {
  if (!isSolution(input)) return false;
  const now = Date.now();
  for (const [sig, until] of used) if (until < now) used.delete(sig);
  if (used.has(input.signature)) return false;
  const ok = await verifySolution(input as Parameters<typeof verifySolution>[0], hmacKey(), true).catch(() => false);
  if (ok) used.set(input.signature, now + (VALID_MINUTES + 1) * 60_000);
  return ok;
}

function isSolution(v: unknown): v is Solution {
  if (!v || typeof v !== "object") return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.algorithm === "string" &&
    typeof s.challenge === "string" &&
    typeof s.salt === "string" &&
    typeof s.signature === "string" &&
    typeof s.number === "number" &&
    s.salt.length < 300
  );
}
