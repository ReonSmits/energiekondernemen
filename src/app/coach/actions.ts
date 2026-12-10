"use server";

import { eq, inArray } from "drizzle-orm";
import { setSetting } from "@/lib/ai/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, canAccessClient, createLoginToken, requireAdmin, requireCoach } from "@/lib/auth";
import { encrypt, encryptJson } from "@/lib/crypto";
import type { CoachAdvies } from "@/lib/coach-advice";
import { db, schema } from "@/lib/db";
import { sendMail } from "@/lib/mail";

async function guard(clientId: string) {
  const coach = await requireCoach();
  if (!(await canAccessClient(coach, clientId))) throw new Error("Geen toegang");
  return coach;
}

export async function addNote(clientId: string, formData: FormData) {
  const coach = await guard(clientId);
  const body = String(formData.get("body") ?? "").trim().slice(0, 8000);
  if (!body) return;
  await db.insert(schema.notes).values({ userId: clientId, authorId: coach.id, body: encrypt(body) });
  await audit(coach.id, clientId, "notitie-toegevoegd");
  if (formData.get("notify") === "on") {
    const [client] = await db.select().from(schema.users).where(eq(schema.users.id, clientId));
    if (client) {
      await sendMail({
        to: client.email,
        subject: `Nieuw bericht van ${coach.name}`,
        heading: "Je coach heeft een bericht voor je",
        paragraphs: [`${coach.name} heeft een bericht geplaatst in je persoonlijke omgeving.`],
        button: { label: "Bekijk bericht", url: `${process.env.APP_URL ?? "http://localhost:3000"}/portal/coach` },
        namens: coach,
      });
    }
  }
  revalidatePath(`/coach/${clientId}`);
}

export async function addCoachAction(clientId: string, formData: FormData) {
  const coach = await guard(clientId);
  const title = String(formData.get("title") ?? "").trim().slice(0, 300);
  if (!title) return;
  const description = String(formData.get("description") ?? "").trim().slice(0, 4000);
  await db.insert(schema.actions).values({
    userId: clientId,
    title,
    description: description ? encrypt(description) : null,
    source: "coach",
    dueDate: String(formData.get("dueDate") ?? "") || null,
  });
  await audit(coach.id, clientId, "actie-toegevoegd");
  revalidatePath(`/coach/${clientId}`);
}

const inviteSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  role: z.enum(["ondernemer", "coach", "admin"]),
  coachId: z.string().uuid().or(z.literal("")),
});

export async function inviteUser(_: unknown, formData: FormData) {
  const admin = await requireAdmin();
  const parsed = inviteSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    role: formData.get("role"),
    coachId: formData.get("coachId") ?? "",
  });
  if (!parsed.success) return { error: "Controleer naam, e-mailadres en rol." };
  const { name, email, role, coachId } = parsed.data;
  const [exists] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (exists) return { error: "Er bestaat al een account met dit e-mailadres." };
  const [user] = await db
    .insert(schema.users)
    .values({ name, email, role, coachId: coachId || null })
    .returning();
  await audit(admin.id, user.id, `uitgenodigd-als-${role}`);
  const url = await createLoginToken(user.id);
  await sendMail({
    to: email,
    subject: "Welkom bij Energiek Ondernemen",
    heading: `Welkom, ${name}`,
    paragraphs: [
      role === "ondernemer"
        ? "Er staat een persoonlijke omgeving voor je klaar. Daarin doorloop je de analyse en vind je straks je persoonlijke profiel met advies en actiepunten."
        : "Er is een account voor je aangemaakt in de coachomgeving van Energiek Ondernemen.",
      "Met de knop hieronder log je direct in. De link is 30 minuten geldig; daarna kun je altijd een nieuwe aanvragen via de inlogpagina.",
    ],
    button: { label: "Naar mijn omgeving", url },
  });
  revalidatePath("/coach/beheer");
  return { ok: `${name} is uitgenodigd.` };
}

export async function updateUser(userId: string, formData: FormData) {
  const admin = await requireAdmin();
  const role = z.enum(["ondernemer", "coach", "admin"]).parse(formData.get("role"));
  const coachId = String(formData.get("coachId") ?? "");
  if (userId === admin.id && role !== "admin") return; // jezelf niet buitensluiten
  await db
    .update(schema.users)
    .set({ role, coachId: coachId && coachId !== userId ? coachId : null })
    .where(eq(schema.users.id, userId));
  await audit(admin.id, userId, "gebruiker-gewijzigd");
  revalidatePath("/coach/beheer");
}

export async function saveCoachSettings(_: unknown, formData: FormData) {
  const admin = await requireAdmin();
  if (formData.get("reset") === "1") {
    await db.delete(schema.settings).where(inArray(schema.settings.key, ["coach_name", "coach_prompt"]));
    await audit(admin.id, null, "digitale-coach-standaard");
    revalidatePath("/", "layout");
    return { ok: "Standaardinstellingen hersteld." };
  }
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const prompt = String(formData.get("prompt") ?? "").trim().slice(0, 20000);
  if (!name || prompt.length < 50) return { error: "Vul een naam en een prompt van minimaal 50 tekens in." };
  await setSetting("coach_name", name);
  await setSetting("coach_prompt", prompt);
  await audit(admin.id, null, "digitale-coach-gewijzigd");
  revalidatePath("/", "layout");
  return { ok: "Opgeslagen. Nieuwe gesprekken gebruiken de nieuwe prompt." };
}

/** Het eigen advies van de coach voor de profielpagina van de ondernemer. */
export async function saveCoachAdvice(clientId: string, formData: FormData) {
  const coach = await guard(clientId);
  const s = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const advies: CoachAdvies = {
    boodschap: s("boodschap", 2000),
    kracht: s("kracht", 1500),
    adviezen: [0, 1, 2].map((i) => ({ titel: s(`titel.${i}`, 140), tekst: s(`tekst.${i}`, 1200) })).filter((a) => a.titel || a.tekst),
  };
  await db
    .insert(schema.coachAdvice)
    .values({ userId: clientId, authorId: coach.id, body: encryptJson(advies) })
    .onConflictDoUpdate({ target: schema.coachAdvice.userId, set: { authorId: coach.id, body: encryptJson(advies), updatedAt: new Date() } });
  await audit(coach.id, clientId, "coachadvies-opgeslagen");
  if (formData.get("notify") === "on") {
    const [client] = await db.select().from(schema.users).where(eq(schema.users.id, clientId));
    if (client) {
      await sendMail({
        to: client.email,
        subject: `${coach.name} heeft advies voor je geschreven`,
        heading: "Je coach heeft advies voor je",
        paragraphs: [`${coach.name} heeft persoonlijk advies toegevoegd aan je profielpagina.`],
        button: { label: "Bekijk mijn profielpagina", url: `${process.env.APP_URL ?? "http://localhost:3000"}/mijn-profiel#coachadvies` },
        namens: coach,
      });
    }
  }
  revalidatePath(`/coach/${clientId}`);
  return;
}
