"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { redirect } from "next/navigation";
import { audit, createLoginToken, createSession, setSessionCookie } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { demoAccounts, demoAccountsOn, demoCode, demoRoles, isDemo, type DemoRole } from "@/lib/demo";
import { sendMail } from "@/lib/mail";

const CONSENT_VERSION = "2026-12";

type State = { ok?: string; error?: string } | undefined;

async function sendLoginMail(user: { id: string; name: string; email: string }) {
  // Eenvoudige rem op misbruik: maximaal 3 links per 15 minuten per gebruiker.
  const recent = await db
    .select({ id: schema.loginTokens.id })
    .from(schema.loginTokens)
    .where(and(eq(schema.loginTokens.userId, user.id), gt(schema.loginTokens.createdAt, new Date(Date.now() - 15 * 60_000))));
  if (recent.length >= 3) return;
  const url = await createLoginToken(user.id);
  await sendMail({
    to: user.email,
    subject: "Je inloglink voor Energiek Ondernemen",
    heading: `Hoi ${user.name}, hier is je inloglink`,
    paragraphs: [
      "Klik op de knop om in te loggen op je persoonlijke omgeving. De link is 30 minuten geldig en werkt één keer.",
      "Heb je deze link niet aangevraagd? Dan kun je deze mail negeren.",
    ],
    button: { label: "Inloggen", url },
  });
}

const genericOk = "Als dit e-mailadres bij ons bekend is, ontvang je binnen een paar minuten een inloglink.";

const demoOnly = "Dit is een demo. Log in met een van de demo-accounts.";

export async function requestLogin(_: State, formData: FormData): Promise<State> {
  if (isDemo()) return { error: demoOnly };
  const email = z.email().safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { error: "Vul een geldig e-mailadres in." };
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email.data));
  if (user) await sendLoginMail(user);
  return { ok: genericOk };
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  consent: z.literal("on"),
});

export async function register(_: State, formData: FormData): Promise<State> {
  if (isDemo()) return { error: demoOnly };
  if (process.env.ALLOW_SIGNUP === "false") return { error: "Aanmelden kan alleen via een uitnodiging van je coach." };
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    consent: formData.get("consent"),
  });
  if (!parsed.success) return { error: "Vul je naam en e-mailadres in en geef toestemming voor de privacyverklaring." };
  const { name, email } = parsed.data;
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (existing) {
    await sendLoginMail(existing);
    return { ok: genericOk };
  }
  const [user] = await db
    .insert(schema.users)
    .values({ name, email, consentVersion: CONSENT_VERSION, consentAt: new Date() })
    .returning();
  await audit(user.id, user.id, "account-aangemaakt");
  await sendLoginMail(user);
  return { ok: "Je account is aangemaakt. Check je mail voor de inloglink." };
}

/** Direct inloggen als demo-account: op de demosite met één klik, op de normale site alleen met DEMO_CODE. */
export async function demoLogin(formData: FormData) {
  if (!demoAccountsOn()) redirect("/inloggen");
  const code = demoCode();
  if (code && !sameSecret(String(formData.get("code") ?? "").trim(), code)) {
    await new Promise((r) => setTimeout(r, 1000)); // rem op raden
    redirect("/inloggen?democode=fout");
  }
  const role = String(formData.get("role")) as DemoRole;
  if (!demoRoles().includes(role)) redirect("/inloggen");
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, demoAccounts[role].email));
  if (!user) redirect("/inloggen?demo=herstellen");
  const { sessionToken } = await createSession(user.id);
  await setSessionCookie(sessionToken);
  redirect(user.role === "ondernemer" ? "/portal" : "/coach");
}

function sameSecret(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}
