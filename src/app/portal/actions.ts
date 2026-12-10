"use server";

import { and, eq, gt, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { buildReport } from "@/lib/advice";
import { aiEnabled } from "@/lib/ai/client";
import { runReflectieAnalyse } from "@/lib/ai/reflectie";
import { appUrl, audit, destroySession, requireStep, requireUser } from "@/lib/auth";
import { decrypt, encrypt, encryptJson, newToken, sha256 } from "@/lib/crypto";
import { perspectieven } from "@/lib/instruments/verdieping";
import { doelStatussen, type DoelStatus, type Reflectie } from "@/lib/reflectie";
import { getAssessment, loadAnalysis, saveAssessment } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { aanleidingen, emptyIntake, type IntakeData } from "@/lib/instruments/intake";
import { emptyKernwaarden, MAX_CORE, values, type KernwaardenData } from "@/lib/instruments/kernwaarden";
import { isComplete, type Answers } from "@/lib/instruments/likert";
import { planSections, type PlanData } from "@/lib/instruments/plan";
import { PROFIEL_VERSION, profielItems } from "@/lib/instruments/profiel";
import { QUICKSCAN_VERSION, quickscanItems } from "@/lib/instruments/quickscan";
import { sendMail } from "@/lib/mail";
import { FEEDBACK_DAYS, sendFeedbackReminder } from "@/lib/feedback-mail";

const MAX_TEXT = 4000;
const text = (v: FormDataEntryValue | null, max = MAX_TEXT) => String(v ?? "").trim().slice(0, max);

// ---------- Intake ----------
export async function saveIntake(formData: FormData) {
  const user = await requireStep("intake");
  const healthConsent = formData.get("healthConsent") === "on";
  if (healthConsent && !user.healthConsentAt) {
    await db.update(schema.users).set({ healthConsentAt: new Date() }).where(eq(schema.users.id, user.id));
  }
  const allowHealth = healthConsent || !!user.healthConsentAt;
  const allowed = aanleidingen.filter((a) => !("health" in a) || allowHealth).map((a) => a.key as string);

  const data: IntakeData = {
    ...emptyIntake,
    bedrijfsnaam: text(formData.get("bedrijfsnaam"), 200),
    sector: text(formData.get("sector"), 200),
    jarenOndernemer: text(formData.get("jarenOndernemer"), 10),
    medewerkers: z.enum(["0", "1-4", "5-19", "20+", ""]).catch("").parse(formData.get("medewerkers")),
    fase: z.enum(["start", "groei", "stabiel", "herstart", "overdracht", ""]).catch("").parse(formData.get("fase")),
    urenPerWeek: text(formData.get("urenPerWeek"), 10),
    aanleiding: formData.getAll("aanleiding").map(String).filter((a) => allowed.includes(a)),
    uitdaging: text(formData.get("uitdaging")),
    ambitie: text(formData.get("ambitie")),
    doelCoaching: text(formData.get("doelCoaching")),
  };
  await saveAssessment(user.id, "intake", data, true);
  revalidatePath("/portal");
  redirect("/portal?opgeslagen=intake");
}

// ---------- Vragenlijsten ----------
const answersSchema = z.record(z.string(), z.number().int().min(1).max(5));

export async function saveQuestionnaire(module: "profiel" | "quickscan", rawAnswers: Answers, finish: boolean) {
  const user = await requireStep(module);
  const items = module === "profiel" ? profielItems : quickscanItems;
  const ids = new Set(items.map((i) => i.id));
  const answers = Object.fromEntries(Object.entries(answersSchema.parse(rawAnswers)).filter(([k]) => ids.has(k)));
  const complete = finish && isComplete(items, answers);
  await saveAssessment(user.id, module, { answers }, complete, module === "profiel" ? PROFIEL_VERSION : QUICKSCAN_VERSION);
  revalidatePath("/portal", "layout");
  return { complete };
}

// ---------- Kernwaarden ----------
export async function saveKernwaarden(input: KernwaardenData, finish: boolean) {
  const user = await requireStep("kernwaarden");
  const names = new Set(values.map((v) => v.name));
  const selected = input.selected.filter((v) => names.has(v)).slice(0, 20);
  const core = input.core.filter((v) => selected.includes(v)).slice(0, MAX_CORE);
  const meanings = Object.fromEntries(
    core.map((v) => [
      v,
      {
        betekenis: String(input.meanings[v]?.betekenis ?? "").slice(0, MAX_TEXT),
        gedrag: String(input.meanings[v]?.gedrag ?? "").slice(0, MAX_TEXT),
      },
    ]),
  );
  const data: KernwaardenData = {
    ...emptyKernwaarden,
    step: Math.min(Math.max(1, input.step), 4),
    selected,
    core,
    meanings,
    kompas: String(input.kompas ?? "").slice(0, 8000),
  };
  const complete = finish && core.length > 0 && data.kompas.trim().length > 0;
  await saveAssessment(user.id, "kernwaarden", data, complete);
  revalidatePath("/portal", "layout");
  return { complete };
}

// ---------- Persoonlijk Ondernemers Plan ----------
export async function savePlan(formData: FormData) {
  const user = await requireStep("plan");
  const data = Object.fromEntries(planSections.map((s) => [s.key, text(formData.get(s.key))])) as PlanData;
  const complete = planSections.every((s) => data[s.key].length > 0);
  await saveAssessment(user.id, "plan", data, complete);

  // Acties uit het plan synchroniseren naar de actielijst.
  const lines = data.acties
    .split("\n")
    .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 20);
  const existing = await db
    .select({ title: schema.actions.title })
    .from(schema.actions)
    .where(and(eq(schema.actions.userId, user.id), eq(schema.actions.source, "plan")));
  const have = new Set(existing.map((e) => e.title));
  const fresh = lines.filter((l) => !have.has(l.slice(0, 300)));
  if (fresh.length) {
    await db.insert(schema.actions).values(fresh.map((title) => ({ userId: user.id, title: title.slice(0, 300), source: "plan" })));
  }
  revalidatePath("/portal", "layout");
  redirect("/portal/plan?opgeslagen=1");
}

// ---------- Acties ----------
export async function adoptAdviceAction(key: string) {
  const user = await requireUser();
  const report = buildReport(await loadAnalysis(user.id, user.name));
  const action = report.actions.find((a) => a.key === key);
  if (!action) return;
  const [exists] = await db
    .select({ id: schema.actions.id })
    .from(schema.actions)
    .where(and(eq(schema.actions.userId, user.id), eq(schema.actions.key, key)));
  if (exists) return;
  await db.insert(schema.actions).values({
    userId: user.id,
    key,
    title: action.title,
    description: encrypt([action.why, "", ...action.steps.map((s) => `• ${s}`)].join("\n")),
    source: "advies",
  });
  revalidatePath("/portal", "layout");
}

export async function addOwnAction(formData: FormData) {
  const user = await requireUser();
  const title = text(formData.get("title"), 300);
  if (!title) return;
  await db.insert(schema.actions).values({ userId: user.id, title, source: "zelf", dueDate: text(formData.get("dueDate"), 10) || null });
  revalidatePath("/portal", "layout");
}

export async function setActionStatus(id: string, status: "open" | "bezig" | "klaar") {
  const user = await requireUser();
  await db
    .update(schema.actions)
    .set({ status: z.enum(["open", "bezig", "klaar"]).parse(status) })
    .where(and(eq(schema.actions.id, id), eq(schema.actions.userId, user.id)));
  revalidatePath("/portal", "layout");
}

export async function deleteAction(id: string) {
  const user = await requireUser();
  await db.delete(schema.actions).where(and(eq(schema.actions.id, id), eq(schema.actions.userId, user.id)));
  revalidatePath("/portal", "layout");
}

// ---------- 360° feedback ----------

const inviteSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  relation: z.enum(["partner", "zakenpartner", "medewerker", "klant", "vriend", "anders"]),
});

export async function inviteFeedback(_: unknown, formData: FormData) {
  const user = await requireStep("feedback");
  const parsed = inviteSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    relation: formData.get("relation"),
  });
  if (!parsed.success) return { error: "Vul een naam, een geldig e-mailadres en de relatie in." };
  const existing = await db.select().from(schema.feedbackRequests).where(eq(schema.feedbackRequests.userId, user.id));
  if (existing.length >= 8) return { error: "Je kunt maximaal 8 mensen uitnodigen." };

  const token = newToken();
  await db.insert(schema.feedbackRequests).values({
    userId: user.id,
    name: parsed.data.name,
    email: encrypt(parsed.data.email),
    relation: parsed.data.relation,
    tokenHash: sha256(token),
    tokenEnc: encrypt(token),
    sentAt: new Date(),
    expiresAt: new Date(Date.now() + FEEDBACK_DAYS * 86_400_000),
  });
  await sendMail({
    to: parsed.data.email,
    subject: `${user.name} vraagt jouw feedback`,
    heading: `Hoe zie jij ${user.name} als ondernemer?`,
    paragraphs: [
      `Beste ${parsed.data.name},`,
      `${user.name} werkt met een coach van Energiek Ondernemen aan zijn of haar ondernemerschap, en vraagt jou om een korte vragenlijst in te vullen. Het kost ongeveer 5 minuten.`,
      `Je antwoorden zijn anoniem: ${user.name} ziet alleen het gemiddelde van minimaal drie feedbackgevers, nooit jouw individuele antwoorden.`,
      `De link is ${FEEDBACK_DAYS} dagen geldig. Lukt het niet meteen? Dan krijg je na een en na twee weken een herinnering.`,
    ],
    button: { label: "Geef feedback", url: `${appUrl()}/feedback/${token}` },
    namens: user,
  });
  revalidatePath("/portal/feedback");
  return { ok: `Uitnodiging verstuurd naar ${parsed.data.name}.` };
}

export async function remindFeedback(id: string) {
  const user = await requireStep("feedback");
  const [req] = await db
    .select()
    .from(schema.feedbackRequests)
    .where(and(eq(schema.feedbackRequests.id, id), eq(schema.feedbackRequests.userId, user.id), isNull(schema.feedbackRequests.completedAt)));
  if (!req?.email) return;
  // Niet vaker dan eens per dag handmatig herinneren.
  if (req.remindedAt && req.remindedAt.getTime() > Date.now() - 86_400_000) return;
  await db.update(schema.feedbackRequests).set({ remindedAt: new Date() }).where(eq(schema.feedbackRequests.id, id));
  await sendFeedbackReminder(req, user, "handmatig");
  revalidatePath("/portal/feedback");
}

export async function deleteFeedback(id: string) {
  const user = await requireUser();
  await db
    .delete(schema.feedbackRequests)
    .where(and(eq(schema.feedbackRequests.id, id), eq(schema.feedbackRequests.userId, user.id), isNull(schema.feedbackRequests.completedAt)));
  revalidatePath("/portal/feedback");
}

// ---------- Privacy ----------
export async function deleteAccount(formData: FormData) {
  const user = await requireUser();
  if (text(formData.get("confirm")).toLowerCase() !== "verwijderen") redirect("/portal/privacy?fout=bevestiging");
  await audit(user.id, null, "account-verwijderd");
  await destroySession();
  await db.delete(schema.users).where(eq(schema.users.id, user.id));
  redirect("/?account=verwijderd");
}

/** Toestemming voor gezondheidsgegevens intrekken: de toestemming en de gezondheidsgegevens in de intake worden gewist. */
export async function revokeHealthConsent() {
  const user = await requireUser();
  const health = new Set(aanleidingen.filter((a) => "health" in a).map((a) => a.key as string));
  const intake = await getAssessment<IntakeData>(user.id, "intake");
  if (intake?.data) {
    await saveAssessment(user.id, "intake", { ...intake.data, aanleiding: intake.data.aanleiding.filter((a) => !health.has(a)) }, intake.status === "afgerond");
  }
  await db.update(schema.users).set({ healthConsentAt: null }).where(eq(schema.users.id, user.id));
  await audit(user.id, user.id, "toestemming-gezondheid-ingetrokken");
  revalidatePath("/portal/privacy");
  redirect("/portal/privacy?gezondheid=ingetrokken");
}

export async function logout() {
  await destroySession();
  redirect("/inloggen?uitgelogd=1");
}

const reflectieSchema = z.object({
  energie: z.coerce.number().int().min(1).max(10),
  balans: z.coerce.number().int().min(1).max(10),
  goed: z.string().trim().max(2000),
  geleerd: z.string().trim().max(2000),
  focus: z.string().trim().max(2000),
});

/** Een nieuwe reflectie, in fase 4 (na het traject, of eerder als de coach die fase openzet). */
export async function saveReflectie(formData: FormData) {
  const user = await requireStep("reflectie");
  const parsed = reflectieSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/portal/reflectie?fout=1");
  const doelen: Reflectie["doelen"] = {};
  for (const p of perspectieven) {
    const v = String(formData.get(`doel.${p.key}`) ?? "");
    if (doelStatussen.some((d) => d.key === v)) doelen[p.key] = v as DoelStatus;
  }
  const data: Reflectie = { ...parsed.data, doelen };
  const [row] = await db.insert(schema.reflections).values({ userId: user.id, body: encryptJson(data) }).returning({ id: schema.reflections.id });
  // Terugkoppeling: met de digitale coach na het antwoord op de achtergrond (de pagina wacht erop), anders direct met de regels.
  const useAi = aiEnabled(user) && !!user.aiConsentAt;
  const job = () => runReflectieAnalyse({ id: user.id, name: user.name, useAi }, row.id);
  if (useAi) after(job);
  else await job();
  revalidatePath("/portal/reflectie");
  redirect("/portal/reflectie?opgeslagen=1");
}

/**
 * De ondernemer vraagt een persoonlijk gesprek aan. De coach krijgt een mail; de reflectie zelf gaat niet mee,
 * alleen wat de ondernemer er zelf bij schrijft. Hooguit één verzoek per dag.
 */
export async function requestCoachTalk(formData: FormData) {
  const user = await requireUser();
  if (!user.coachId) redirect("/portal/coach");
  const [coach] = await db.select().from(schema.users).where(eq(schema.users.id, user.coachId));
  if (!coach) redirect("/portal/coach");
  const recent = await db
    .select({ id: schema.auditLog.id })
    .from(schema.auditLog)
    .where(and(eq(schema.auditLog.subjectId, user.id), eq(schema.auditLog.action, "gesprek-aangevraagd"), gt(schema.auditLog.createdAt, new Date(Date.now() - 86_400_000))));
  if (recent.length) redirect("/portal/reflectie?gesprek=al");
  const bericht = text(formData.get("bericht")).slice(0, 1000);
  const first = user.name.split(" ")[0];
  await db.insert(schema.notes).values({
    userId: user.id,
    authorId: user.id,
    body: encrypt(`Ik wil graag een persoonlijk gesprek.${bericht ? `\n\n${bericht}` : ""}`),
  });
  await audit(user.id, user.id, "gesprek-aangevraagd");
  await sendMail({
    to: coach.email,
    subject: `${first} vraagt een persoonlijk gesprek aan`,
    heading: `${first} wil graag met je praten`,
    paragraphs: [
      `${user.name} heeft na een reflectie in de online omgeving een persoonlijk gesprek aangevraagd.`,
      ...(bericht ? [`${first} schreef erbij: “${bericht}”`] : []),
      "Neem je contact op om een moment te plannen?",
    ],
    button: { label: "Naar de coachomgeving", url: `${appUrl()}/coach/${user.id}` },
  });
  redirect("/portal/reflectie?gesprek=1");
}

export async function deleteReflectie(id: string) {
  const user = await requireUser();
  await db.delete(schema.reflections).where(and(eq(schema.reflections.id, id), eq(schema.reflections.userId, user.id)));
  revalidatePath("/portal/reflectie");
}

/** Herinnering aan/uit, en na het traject: mag de coach nog meekijken? */
export async function saveReflectieInstellingen(formData: FormData) {
  const user = await requireStep("reflectie");
  const coachAfterTraject = formData.get("coach") === "on";
  await db
    .update(schema.users)
    .set({ reflectReminder: formData.get("herinnering") === "on", ...(user.trajectEndedAt ? { coachAfterTraject } : {}) })
    .where(eq(schema.users.id, user.id));
  if (user.trajectEndedAt && coachAfterTraject !== user.coachAfterTraject)
    await audit(user.id, user.id, coachAfterTraject ? "coach-inzage-na-traject-aan" : "coach-inzage-na-traject-uit");
  revalidatePath("/portal/reflectie");
}
