"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { checkSolution, newChallenge, type Challenge } from "./captcha";
import { contactInbox, getContact, type ContactItem } from "./contacts";
import { sendMail } from "./mail";

// ---------- Eenvoudige limiet per IP-adres, in het geheugen ----------
const hits = new Map<string, number[]>();
async function tooMany(bucket: string, max: number, windowMs: number) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "onbekend").trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => t > now - windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => t > now - windowMs)) hits.delete(k);
  return list.length > max;
}

/** Een nieuwe opgave voor de browser. Het formulier krijgt een iets zwaardere dan het tonen van een adres. */
export async function getChallenge(kind: "reveal" | "form"): Promise<Challenge> {
  return newChallenge(kind === "form" ? 100_000 : 40_000);
}

/** Geeft een e-mailadres of telefoonnummer terug, alleen met een geldige oplossing. */
export async function revealContact(id: string, solution: unknown): Promise<ContactItem | null> {
  if (typeof id !== "string" || id.length > 80) return null;
  if (await tooMany("reveal", 40, 60 * 60_000)) return null;
  if (!(await checkSolution(solution))) return null;
  return getContact(id);
}

// ---------- Contactformulier ----------
export type ContactFormState = { ok?: boolean; error?: string; fields?: Record<string, string> };

const schema = z.object({
  naam: z.string().trim().min(2, "Vul je naam in.").max(120),
  email: z.string().trim().email("Vul een geldig e-mailadres in.").max(200),
  telefoon: z
    .string()
    .trim()
    .max(30)
    .regex(/^[0-9+()\-\s]*$/, "Vul een geldig telefoonnummer in, of laat het leeg."),
  bedrijf: z.string().trim().max(160),
  onderwerp: z.enum(["kennismaken", "verzekeraar", "anders"]),
  bericht: z.string().trim().min(10, "Vertel in een paar zinnen waar je tegenaan loopt.").max(4000),
});

const onderwerpen = { kennismaken: "Kennismaken met een coach", verzekeraar: "Ik bel namens een verzekeraar", anders: "Iets anders" } as const;

export async function sendContactForm(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const raw = Object.fromEntries(["naam", "email", "telefoon", "bedrijf", "onderwerp", "bericht"].map((k) => [k, String(formData.get(k) ?? "")]));
  const fail = (error: string): ContactFormState => ({ error, fields: raw });

  // Honingpot: een verborgen veld dat alleen bots invullen. Doe alsof het gelukt is.
  if (String(formData.get("website") ?? "")) return { ok: true };
  if (formData.get("akkoord") !== "on") return fail("Geef aan dat we je gegevens mogen gebruiken om contact op te nemen.");

  let solution: unknown = null;
  try {
    solution = JSON.parse(String(formData.get("altcha") ?? ""));
  } catch {}
  if (!(await checkSolution(solution))) return fail("De controle tegen spam is niet gelukt. Probeer het nog een keer.");
  if (await tooMany("form", 5, 60 * 60_000)) return fail("Je hebt al een paar berichten gestuurd. Probeer het later opnieuw, of bel ons.");

  const parsed = schema.safeParse(raw);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Controleer de velden.");
  const d = parsed.data;

  try {
    await sendMail({
      to: contactInbox(),
      replyTo: `${d.naam.replace(/[<>"\r\n]/g, "")} <${d.email}>`,
      fromName: `${d.naam.replace(/[<>"\r\n]/g, "")} via de website`,
      subject: `${onderwerpen[d.onderwerp]}: ${d.naam}${d.bedrijf ? ` (${d.bedrijf})` : ""}`,
      heading: `Nieuw bericht via het contactformulier`,
      paragraphs: [
        `Naam: ${d.naam}`,
        `E-mail: ${d.email}`,
        ...(d.telefoon ? [`Telefoon: ${d.telefoon}`] : []),
        ...(d.bedrijf ? [`Bedrijf: ${d.bedrijf}`] : []),
        `Onderwerp: ${onderwerpen[d.onderwerp]}`,
        "",
        ...d.bericht.split(/\n{2,}/),
        "",
        "Antwoord je op deze mail, dan gaat je antwoord direct naar de afzender.",
      ],
    });
  } catch (e) {
    console.error("[contact] versturen mislukt", e);
    return fail("Het versturen is niet gelukt. Probeer het later opnieuw, of bel ons.");
  }
  return { ok: true };
}
