import "server-only";
import { and, asc, count, desc, eq, isNotNull } from "drizzle-orm";
import { averageScores, buildReport, MIN_FEEDBACK, type AnalysisInput } from "./advice";
import { decrypt, decryptJson, encryptJson } from "./crypto";
import { db, schema } from "./db";
import type { Module } from "./db/schema";
import type { IntakeData } from "./instruments/intake";
import type { KernwaardenData } from "./instruments/kernwaarden";
import { scoreScales, type Answers } from "./instruments/likert";
import type { PlanData } from "./instruments/plan";
import type { DoelenData, DrieluikData, IkigaiData, LevenswielData, VerhaalData } from "./instruments/verdieping";
import { profielItems, profielResult, type ProfielResult } from "./instruments/profiel";
import { quickscanItems, type QsTheme } from "./instruments/quickscan";

export async function getAssessment<T>(userId: string, module: Module) {
  const [row] = await db
    .select()
    .from(schema.assessments)
    .where(and(eq(schema.assessments.userId, userId), eq(schema.assessments.module, module)));
  if (!row) return null;
  return { ...row, data: decryptJson<T>(row.data) as T };
}

export async function saveAssessment(userId: string, module: Module, data: unknown, complete: boolean, version?: string) {
  const now = new Date();
  const values = {
    data: encryptJson(data),
    status: complete ? ("afgerond" as const) : ("bezig" as const),
    completedAt: complete ? now : null,
    updatedAt: now,
    instrumentVersion: version,
  };
  await db
    .insert(schema.assessments)
    .values({ userId, module, ...values })
    .onConflictDoUpdate({ target: [schema.assessments.userId, schema.assessments.module], set: values });
}

export async function getProgress(userId: string) {
  const rows = await db
    .select({ module: schema.assessments.module, status: schema.assessments.status })
    .from(schema.assessments)
    .where(eq(schema.assessments.userId, userId));
  const status = Object.fromEntries(rows.map((r) => [r.module, r.status])) as Partial<Record<Module, "bezig" | "afgerond">>;
  const fb = await db
    .select({ completedAt: schema.feedbackRequests.completedAt })
    .from(schema.feedbackRequests)
    .where(eq(schema.feedbackRequests.userId, userId));
  const [refl] = await db.select({ n: count() }).from(schema.reflections).where(eq(schema.reflections.userId, userId));
  return { status, feedbackInvited: fb.length, feedbackDone: fb.filter((f) => f.completedAt).length, reflecties: refl?.n ?? 0 };
}

export async function getFeedbackScores(userId: string) {
  const rows = await db
    .select({ answers: schema.feedbackRequests.answers, open: schema.feedbackRequests.openAnswers })
    .from(schema.feedbackRequests)
    .where(and(eq(schema.feedbackRequests.userId, userId), isNotNull(schema.feedbackRequests.completedAt)));
  const scores = rows.map((r) => scoreScales(profielItems, decryptJson<Answers>(r.answers) ?? {}));
  // Anonimiteit: alleen een gemiddelde, en de open antwoorden zonder naam, bij minimaal MIN_FEEDBACK respondenten.
  const enough = rows.length >= MIN_FEEDBACK;
  const open = rows.map((r) => decryptJson<{ waardering: string; groei: string }>(r.open)).filter((x) => x !== null);
  // Op alfabet, zodat de volgorde niets zegt over wie wat schreef.
  const list = (k: "waardering" | "groei") => (enough ? open.map((o) => o[k]).filter(Boolean).sort((a, b) => a.localeCompare(b, "nl")) : []);
  return {
    respondents: rows.length,
    scores: enough ? averageScores(scores) : null,
    open: { waardering: list("waardering"), groei: list("groei") },
  };
}

export async function loadAnalysis(userId: string, name: string): Promise<AnalysisInput> {
  const done = <T>(a: { status: string; data: T } | null) => (a && a.status === "afgerond" ? a.data : null);
  const [intake, profiel, quickscan, kernwaarden, plan, feedback] = await Promise.all([
    getAssessment<IntakeData>(userId, "intake"),
    getAssessment<{ answers: Answers }>(userId, "profiel"),
    getAssessment<{ answers: Answers }>(userId, "quickscan"),
    getAssessment<KernwaardenData>(userId, "kernwaarden"),
    getAssessment<PlanData>(userId, "plan"),
    getFeedbackScores(userId),
  ]);
  const p = done(profiel);
  const q = done(quickscan);
  return {
    name,
    intake: done(intake),
    profiel: p ? (profielResult(scoreScales(profielItems, p.answers)) as ProfielResult) : null,
    quickscan: q ? (scoreScales(quickscanItems, q.answers) as Record<QsTheme, number>) : null,
    feedback,
    kernwaarden: done(kernwaarden),
    plan: plan?.data ?? null,
  };
}

export async function getReport(userId: string, name: string) {
  const input = await loadAnalysis(userId, name);
  return { input, report: buildReport(input) };
}

export async function getActions(userId: string) {
  const rows = await db
    .select()
    .from(schema.actions)
    .where(eq(schema.actions.userId, userId))
    .orderBy(asc(schema.actions.position), asc(schema.actions.createdAt));
  return rows.map((r) => ({ ...r, description: r.description ? decrypt(r.description) : null }));
}

export async function getNotes(userId: string) {
  const rows = await db
    .select({ note: schema.notes, author: schema.users.name })
    .from(schema.notes)
    .leftJoin(schema.users, eq(schema.notes.authorId, schema.users.id))
    .where(eq(schema.notes.userId, userId))
    .orderBy(desc(schema.notes.createdAt));
  return rows.map((r) => ({ ...r.note, body: decrypt(r.note.body), author: r.author ?? "Onbekend" }));
}

/** Inhoud van de verdiepingsstappen (ook als ze nog niet zijn afgerond). */
export async function loadVerdieping(userId: string) {
  const [levenswiel, ikigai, drieluik, doelen, verhaal] = await Promise.all([
    getAssessment<LevenswielData>(userId, "levenswiel"),
    getAssessment<IkigaiData>(userId, "ikigai"),
    getAssessment<DrieluikData>(userId, "drieluik"),
    getAssessment<DoelenData>(userId, "doelen"),
    getAssessment<VerhaalData>(userId, "verhaal"),
  ]);
  return {
    levenswiel: levenswiel?.data ?? null,
    ikigai: ikigai?.data ?? null,
    drieluik: drieluik?.data ?? null,
    doelen: doelen?.data ?? null,
    verhaal: verhaal?.data ?? null,
  };
}
export type Verdieping = Awaited<ReturnType<typeof loadVerdieping>>;
