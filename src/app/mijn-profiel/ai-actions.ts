"use server";

import { and, eq, gte, count } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { audit, requireUser } from "@/lib/auth";
import { aiEnabled } from "@/lib/ai/client";
import { getProfielAi, markeerBezig, verrijkProfiel, zetUit } from "@/lib/ai/profiel";
import { db, schema } from "@/lib/db";

const PER_DAG = 10;

/** Laat de digitale coach de persoonlijke teksten (opnieuw) schrijven, op de achtergrond. */
export async function verrijkProfielAction(): Promise<{ fout?: string }> {
  const user = await requireUser();
  if (!aiEnabled(user) || !user.aiConsentAt) return { fout: "Zet eerst de digitale coach aan." };
  const huidig = await getProfielAi(user.id);
  if (huidig?.bezigSinds && Date.now() - Date.parse(huidig.bezigSinds) < 3 * 60_000) return {};
  const [{ n }] = await db
    .select({ n: count() })
    .from(schema.auditLog)
    .where(
      and(
        eq(schema.auditLog.actorId, user.id),
        eq(schema.auditLog.action, "profiel-ai-geschreven"),
        gte(schema.auditLog.createdAt, new Date(Date.now() - 24 * 3600_000)),
      ),
    );
  if (n >= PER_DAG) return { fout: "Je hebt vandaag al vaak nieuwe teksten laten schrijven. Probeer het morgen weer." };
  await markeerBezig(user.id);
  await audit(user.id, user.id, "profiel-ai-geschreven");
  after(() => verrijkProfiel(user));
  revalidatePath("/mijn-profiel");
  return {};
}

export async function profielAiAan(aan: boolean) {
  const user = await requireUser();
  await zetUit(user.id, !aan);
  await audit(user.id, user.id, aan ? "profiel-ai-aan" : "profiel-ai-uit");
  revalidatePath("/mijn-profiel");
}
