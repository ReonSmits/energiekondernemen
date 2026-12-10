"use server";

import { eq, inArray } from "drizzle-orm";
import { setSetting } from "@/lib/ai/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { appUrl, audit, canAccessClient, createLoginToken, requireAdmin, requireCoach } from "@/lib/auth";
import { encrypt, encryptJson } from "@/lib/crypto";
import type { CoachAdvies } from "@/lib/coach-advice";
import { db, schema } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { isDemoUser } from "@/lib/demo";
import { phaseKeys, phases, type PhaseKey } from "@/lib/steps";

function phasesFrom(formData: FormData): PhaseKey[] {
  const chosen = formData.getAll("fase").map(String);
  return phaseKeys.filter((k) => chosen.includes(k));
}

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

/**
 * Deelnemers komen alleen binnen via een uitnodiging. Een coach nodigt een ondernemer uit en wordt
 * daarvan automatisch de coach; een beheerder kan ook coaches en beheerders uitnodigen.
 */
export async function inviteUser(_: unknown, formData: FormData) {
  const inviter = await requireCoach();
  if (isDemoUser(inviter)) return { error: "Met een demo-account kun je niemand uitnodigen." };
  const isAdmin = inviter.role === "admin";
  const parsed = inviteSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    role: isAdmin ? formData.get("role") : "ondernemer",
    coachId: isAdmin ? (formData.get("coachId") ?? "") : inviter.id,
  });
  if (!parsed.success) return { error: "Controleer naam en e-mailadres." };
  const { name, email, role, coachId } = parsed.data;
  const open = phasesFrom(formData);
  if (role === "ondernemer" && open.length === 0) return { error: "Zet minstens één fase open." };
  const [exists] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (exists) return { error: "Er bestaat al een account met dit e-mailadres." };
  const [user] = await db
    .insert(schema.users)
    .values({ name, email, role, coachId: coachId || null, openPhases: role === "ondernemer" ? open : phaseKeys })
    .returning();
  await audit(inviter.id, user.id, `uitgenodigd-als-${role}`);
  const url = await createLoginToken(user.id);
  await sendMail({
    to: email,
    subject: "Welkom bij Energiek Ondernemen",
    heading: `Welkom, ${name}`,
    paragraphs: [
      role === "ondernemer"
        ? `${isAdmin ? "Er" : `${inviter.name} heeft voor je`} staat een persoonlijke omgeving voor je klaar${isAdmin ? "" : " gezet"}. Daarin doorloop je de route van Energiek Ondernemen en vind je straks je persoonlijke profiel met advies en actiepunten. Je begint met de fase ${phases.find((p) => p.key === open[0])?.title}; je coach zet de volgende fasen voor je open.`
        : "Er is een account voor je aangemaakt in de coachomgeving van Energiek Ondernemen.",
      "Met de knop hieronder log je direct in. De link is 30 minuten geldig; daarna kun je altijd een nieuwe aanvragen via de inlogpagina.",
    ],
    button: { label: "Naar mijn omgeving", url },
  });
  revalidatePath("/coach/beheer");
  revalidatePath("/coach");
  return { ok: `${name} is uitgenodigd en krijgt een mail met een inloglink.` };
}

/** De coach zet fasen van de route open (of weer dicht) voor een ondernemer. */
export async function setOpenPhases(clientId: string, formData: FormData) {
  const coach = await guard(clientId);
  const [client] = await db.select().from(schema.users).where(eq(schema.users.id, clientId));
  if (!client || client.role !== "ondernemer") return;
  const open = phasesFrom(formData);
  if (open.length === 0) return;
  await db.update(schema.users).set({ openPhases: open }).where(eq(schema.users.id, clientId));
  await audit(coach.id, clientId, `fasen-open:${open.join(",")}`);
  const nieuw = phases.filter((p) => open.includes(p.key) && !client.openPhases.includes(p.key));
  if (nieuw.length && formData.get("notify") === "on") {
    await sendMail({
      to: client.email,
      subject: `${nieuw.length > 1 ? "Fasen" : "Fase"} ${nieuw.map((p) => p.title).join(" en ")} ${nieuw.length > 1 ? "staan" : "staat"} voor je open`,
      heading: `Hoi ${client.name.split(" ")[0]}, je kunt verder`,
      paragraphs: [
        `${coach.name} heeft ${nieuw.length > 1 ? "de fasen" : "de fase"} ${nieuw.map((p) => p.title).join(" en ")} voor je opengezet. Je vindt de nieuwe stappen in je persoonlijke omgeving.`,
        "Neem er rustig de tijd voor. Veel ondernemers doen een of twee stappen per week.",
      ],
      button: { label: "Verder met mijn route", url: `${appUrl()}${nieuw[0].steps[0].href}` },
    });
  }
  revalidatePath(`/coach/${clientId}`);
  revalidatePath("/coach");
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

/**
 * Traject afronden of weer openen. Dit mag de eigen coach (of beheer) ook als hij of zij na de afronding
 * niet meer meekijkt: de ondernemer houdt de omgeving en alle fasen gaan open. De coach houdt inzage,
 * tenzij de ondernemer die zelf uitzet.
 */
export async function setTrajectEnded(clientId: string, formData: FormData) {
  const coach = await requireCoach();
  const [client] = await db.select().from(schema.users).where(eq(schema.users.id, clientId));
  if (!client || client.role !== "ondernemer") return;
  if (coach.role !== "admin" && client.coachId !== coach.id) throw new Error("Geen toegang");
  const end = formData.get("einde") === "1";
  if (end) {
    await db
      .update(schema.users)
      .set({ trajectEndedAt: new Date(), openPhases: phaseKeys })
      .where(eq(schema.users.id, clientId));
    await audit(coach.id, clientId, "traject-afgerond");
    await sendMail({
      to: client.email,
      subject: "Je traject is afgerond, je omgeving blijft van jou",
      heading: `Hoi ${client.name.split(" ")[0]}, gefeliciteerd`,
      paragraphs: [
        `${coach.name} heeft je traject bij Energiek Ondernemen afgerond. Je persoonlijke omgeving blijft gewoon van jou: je profiel, je doelen, je actieplan en je plan.`,
        "Daarvoor staat nu fase 4 voor je open: Na het traject. Daar houd je je doelen bij en sta je elke maand even stil bij hoe het gaat. Met die korte reflectie zie je hoe je groeit. Als je wilt, krijg je daar elke maand een herinnering voor.",
        "Je coach kan blijven meekijken, zodat jullie makkelijk contact houden. Wil je dat niet, dan zet je het uit bij Reflectie, onder Instellingen.",
      ],
      button: { label: "Naar mijn omgeving", url: `${appUrl()}/portal/reflectie` },
    });
  } else {
    await db.update(schema.users).set({ trajectEndedAt: null }).where(eq(schema.users.id, clientId));
    await audit(coach.id, clientId, "traject-heropend");
    await sendMail({
      to: client.email,
      subject: "Je traject is weer geopend",
      heading: `Hoi ${client.name.split(" ")[0]}`,
      paragraphs: [`${coach.name} heeft je traject bij Energiek Ondernemen weer geopend. Je coach kijkt daardoor weer mee in je omgeving.`],
      button: { label: "Naar mijn omgeving", url: `${appUrl()}/portal` },
    });
  }
  revalidatePath(`/coach/${clientId}`);
  revalidatePath("/coach");
}
