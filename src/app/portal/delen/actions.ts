"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { getShareForUser, hashPassword, MIN_PASSWORD, newSlug } from "@/lib/share";

type State = { ok?: string; error?: string } | undefined;

const geldigheid = { "30": 30, "90": 90, "365": 365, geen: null } as const;

const schemaForm = z.object({
  password: z.string().max(200),
  geldig: z.enum(["30", "90", "365", "geen"]),
});

/** Link aanmaken of de instellingen bijwerken. Een leeg wachtwoordveld laat het bestaande wachtwoord staan. */
export async function saveShare(_: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const parsed = schemaForm.safeParse({ password: String(formData.get("password") ?? ""), geldig: formData.get("geldig") });
  if (!parsed.success) return { error: "Controleer je invoer." };
  const { password, geldig } = parsed.data;
  const existing = await getShareForUser(user.id);
  if (!existing && !password) return { error: `Kies een wachtwoord van minimaal ${MIN_PASSWORD} tekens.` };
  if (password && password.length < MIN_PASSWORD) return { error: `Het wachtwoord moet minimaal ${MIN_PASSWORD} tekens hebben.` };

  const days = geldigheid[geldig];
  const values = {
    showWelzijn: formData.get("welzijn") === "on",
    showPrive: formData.get("prive") === "on",
    expiresAt: days ? new Date(Date.now() + days * 86_400_000) : null,
    updatedAt: new Date(),
  };

  if (!existing) {
    await db.insert(schema.profileShares).values({ userId: user.id, slug: newSlug(), passwordHash: await hashPassword(password), ...values });
    await audit(user.id, user.id, "profiel-delen-aangezet");
    revalidatePath("/portal/delen");
    return { ok: "Je link is klaar. Stuur hem samen met het wachtwoord naar wie je hem wilt laten zien." };
  }

  await db
    .update(schema.profileShares)
    .set({
      ...values,
      ...(password
        ? { passwordHash: await hashPassword(password), passwordVersion: sql`${schema.profileShares.passwordVersion} + 1`, failedAttempts: 0, lockedUntil: null }
        : {}),
    })
    .where(eq(schema.profileShares.userId, user.id));
  await audit(user.id, user.id, password ? "profiel-delen-wachtwoord-gewijzigd" : "profiel-delen-gewijzigd");
  revalidatePath("/portal/delen");
  return { ok: password ? "Opgeslagen. Wie de pagina al bekeek, moet het nieuwe wachtwoord invullen." : "Opgeslagen." };
}

/** Nieuwe link: de oude werkt direct niet meer. */
export async function renewShareLink() {
  const user = await requireUser();
  await db
    .update(schema.profileShares)
    .set({ slug: newSlug(), passwordVersion: sql`${schema.profileShares.passwordVersion} + 1`, failedAttempts: 0, lockedUntil: null, updatedAt: new Date() })
    .where(eq(schema.profileShares.userId, user.id));
  await audit(user.id, user.id, "profiel-delen-nieuwe-link");
  revalidatePath("/portal/delen");
}

/** Delen uitzetten: de link en het wachtwoord worden verwijderd. */
export async function stopSharing() {
  const user = await requireUser();
  await db.delete(schema.profileShares).where(eq(schema.profileShares.userId, user.id));
  await audit(user.id, user.id, "profiel-delen-uitgezet");
  revalidatePath("/portal/delen");
}
