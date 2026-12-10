"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit, requireUser } from "@/lib/auth";
import { clearConversation } from "@/lib/ai/chat";
import { aiEnabled, aiLive } from "@/lib/ai/client";
import { draftVerhaalDemo } from "@/lib/ai/demo-coach";
import { draftVerhaal } from "@/lib/ai/verhaal";
import { getAssessment, saveAssessment } from "@/lib/data";
import { db, schema } from "@/lib/db";
import type { VerhaalData } from "@/lib/instruments/verdieping";

export async function giveAiConsent() {
  const user = await requireUser();
  await db.update(schema.users).set({ aiConsentAt: new Date() }).where(eq(schema.users.id, user.id));
  await audit(user.id, user.id, "ai-toestemming-gegeven");
  revalidatePath("/portal", "layout");
}

export async function revokeAiConsent() {
  const user = await requireUser();
  await clearConversation(user.id);
  // De persoonlijke profielteksten zijn door de AI geschreven: die gaan mee weg.
  await db.delete(schema.assessments).where(and(eq(schema.assessments.userId, user.id), eq(schema.assessments.module, "profiel-ai")));
  await db.update(schema.users).set({ aiConsentAt: null }).where(eq(schema.users.id, user.id));
  await audit(user.id, user.id, "ai-toestemming-ingetrokken");
  revalidatePath("/portal", "layout");
}

export async function newConversation() {
  const user = await requireUser();
  await clearConversation(user.id);
  revalidatePath("/portal/digitale-coach");
}

export async function draftVerhaalAction() {
  const user = await requireUser();
  if (!aiEnabled(user) || !user.aiConsentAt) redirect("/portal/digitale-coach");
  let draft: VerhaalData | null = null;
  try {
    draft = aiLive() ? await draftVerhaal(user.id, user.name) : await draftVerhaalDemo(user.id);
  } catch (err) {
    console.error("[verhaal-concept]", err);
  }
  if (!draft) redirect("/portal/verhaal?concept=mislukt");
  const current = await getAssessment<VerhaalData>(user.id, "verhaal");
  // Alleen lege velden vullen: wat de ondernemer zelf schreef, blijft staan.
  const merged = Object.fromEntries(
    Object.entries(draft).map(([k, v]) => [k, current?.data[k as keyof VerhaalData] || v]),
  ) as VerhaalData;
  await saveAssessment(user.id, "verhaal", merged, false);
  revalidatePath("/portal", "layout");
  redirect("/portal/verhaal?concept=1");
}
