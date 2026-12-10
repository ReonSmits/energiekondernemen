"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { audit, destroySession, requireLogin } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { site } from "@/lib/site";

/** Akkoord met de privacyverklaring bij de eerste keer inloggen. */
export async function acceptPrivacy(formData: FormData) {
  const user = await requireLogin();
  if (formData.get("akkoord") !== "on") redirect("/akkoord?fout=1");
  if (!user.consentAt) {
    await db.update(schema.users).set({ consentAt: new Date(), consentVersion: site.legal.privacyVersion }).where(eq(schema.users.id, user.id));
    await audit(user.id, user.id, "privacyverklaring-akkoord");
  }
  redirect(user.role === "ondernemer" ? "/portal" : "/coach");
}

export async function declinePrivacy() {
  await destroySession();
  redirect("/contact");
}
