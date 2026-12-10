import { getReflections } from "@/lib/reflectie";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { audit, getCurrentUser } from "@/lib/auth";
import { decryptJson } from "@/lib/crypto";
import { getConversation } from "@/lib/ai/chat";
import { getActions, getNotes } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { getShareForUser, shareUrl } from "@/lib/share";
import { getCoachAdvice } from "@/lib/coach-advice";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Niet ingelogd", { status: 401 });

  const assessments = await db.select().from(schema.assessments).where(eq(schema.assessments.userId, user.id));
  const feedback = await db
    .select({ name: schema.feedbackRequests.name, relation: schema.feedbackRequests.relation, completedAt: schema.feedbackRequests.completedAt })
    .from(schema.feedbackRequests)
    .where(eq(schema.feedbackRequests.userId, user.id));

  const share = await getShareForUser(user.id);
  const body = {
    exportedAt: new Date().toISOString(),
    account: {
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      consentAt: user.consentAt,
      consentVersion: user.consentVersion,
      healthConsentAt: user.healthConsentAt,
      aiConsentAt: user.aiConsentAt,
      trajectAfgerondOp: user.trajectEndedAt,
      coachMagMeekijkenNaTraject: user.coachAfterTraject,
      maandelijkseHerinnering: user.reflectReminder,
    },
    modules: assessments.map((a) => ({
      module: a.module,
      status: a.status,
      instrumentVersion: a.instrumentVersion,
      completedAt: a.completedAt,
      data: decryptJson(a.data),
    })),
    feedbackInvitations: feedback, // individuele antwoorden van anderen worden niet gedeeld (anonimiteit)
    actions: await getActions(user.id),
    notes: await getNotes(user.id),
    adviesVanCoach: await getCoachAdvice(user.id),
    reflecties: await getReflections(user.id, 1000),
    digitaleCoach: (await getConversation(user.id)).map(({ role, text, actions }) => ({ role, text, actions })),
    profielDelen: share
      ? {
          link: shareUrl(share.slug),
          aangemaakt: share.createdAt,
          werktTot: share.expiresAt,
          toontHoeHetGaat: share.showWelzijn,
          toontPrivedeelDrieluik: share.showPrive,
          keerBekeken: share.views,
          laatstBekeken: share.lastViewedAt,
        }
      : null,
    logboek: await db
      .select({ actie: schema.auditLog.action, moment: schema.auditLog.createdAt })
      .from(schema.auditLog)
      .where(eq(schema.auditLog.subjectId, user.id)),
  };
  await audit(user.id, user.id, "gegevens-geexporteerd");
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="energiek-ondernemen-gegevens.json"`,
    },
  });
}
