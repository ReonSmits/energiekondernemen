"use server";

import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { audit } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { getShareBySlug, grantAccess, LOCK_MINUTES, MAX_ATTEMPTS, verifyPassword } from "@/lib/share";

type State = { error?: string } | undefined;

export async function unlockProfile(slug: string, _: State, formData: FormData): Promise<State> {
  const share = await getShareBySlug(slug);
  if (!share) return { error: "Deze link werkt niet (meer)." };
  if (share.lockedUntil && share.lockedUntil > new Date()) {
    const min = Math.ceil((share.lockedUntil.getTime() - Date.now()) / 60_000);
    return { error: `Er is te vaak een verkeerd wachtwoord ingevuld. Probeer het over ${min} ${min === 1 ? "minuut" : "minuten"} opnieuw.` };
  }

  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!password || !(await verifyPassword(password, share.passwordHash))) {
    await new Promise((r) => setTimeout(r, 600)); // rem op raden
    const attempts = share.failedAttempts + 1;
    const lock = attempts >= MAX_ATTEMPTS;
    await db
      .update(schema.profileShares)
      .set(lock ? { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } : { failedAttempts: attempts })
      .where(eq(schema.profileShares.id, share.id));
    if (lock) {
      await audit(null, share.userId, "gedeeld-profiel-geblokkeerd");
      return { error: `Er is te vaak een verkeerd wachtwoord ingevuld. Probeer het over ${LOCK_MINUTES} minuten opnieuw.` };
    }
    return { error: "Dit wachtwoord klopt niet." };
  }

  await db
    .update(schema.profileShares)
    .set({ failedAttempts: 0, lockedUntil: null, views: sql`${schema.profileShares.views} + 1`, lastViewedAt: new Date() })
    .where(eq(schema.profileShares.id, share.id));
  await audit(null, share.userId, "gedeeld-profiel-bekeken");
  await grantAccess(share);
  redirect(`/profiel/${slug}`);
}
