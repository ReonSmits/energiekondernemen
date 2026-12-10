import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { demoAccountsOn, isDemo } from "../demo";
import { db, schema } from "./index";

export async function bootstrap() {
  const migrationsFolder = process.env.MIGRATIONS_DIR ?? path.join(process.cwd(), "drizzle");
  // Wacht op de database: bij een herstart van de server kan de app eerder klaar zijn dan Postgres.
  for (let attempt = 1; ; attempt++) {
    try {
      await migrate(db, { migrationsFolder });
      break;
    } catch (err) {
      const code = (err as { code?: string; cause?: { code?: string } }).code ?? (err as { cause?: { code?: string } }).cause?.code;
      const notReady = ["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "57P03", "CONNECTION_CLOSED"].includes(code ?? "");
      if (!notReady || attempt >= 150) throw err; // maximaal 5 minuten
      console.info(`[db] database nog niet bereikbaar (${code}), opnieuw over 2 seconden`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  console.info("[db] migraties uitgevoerd");

  // Eerste beheerder op basis van ADMIN_EMAIL / ADMIN_NAME.
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (email) {
    const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, email));
    if (!existing) {
      await db.insert(schema.users).values({ email, name: process.env.ADMIN_NAME ?? "Beheerder", role: "admin" });
      console.info(`[db] beheerder ${email} aangemaakt; log in via /inloggen`);
    }
  }

  // Verlopen sessies, inloglinks, deellinks en e-mailadressen van genodigden opruimen, bij de start en daarna dagelijks.
  const { cleanUp } = await import("../retention");
  const runCleanUp = () => cleanUp().catch((e) => console.error("[opruimen] mislukt", e));
  await runCleanUp();
  setInterval(runCleanUp, 86_400_000).unref();

  // Automatische herinneringen: 360° feedback (na een en na twee weken) en de maandelijkse reflectie, elk uur bekeken.
  const { sendDueFeedbackReminders } = await import("../feedback-mail");
  const { sendDueReflectReminders } = await import("../reflectie");
  const runReminders = () =>
    Promise.all([
      sendDueFeedbackReminders().catch((e) => console.error("[feedback] herinneringen mislukt", e)),
      sendDueReflectReminders().catch((e) => console.error("[reflectie] herinneringen mislukt", e)),
    ]);
  await runReminders();
  setInterval(runReminders, 3_600_000).unref();

  // Demo-accounts (demosite of DEMO_CODE): herstellen bij elke start en daarna periodiek.
  if (process.env.DEMO_CODE && !demoAccountsOn()) console.warn(`[demo] DEMO_CODE is te kort (minimaal 8 tekens); demo-accounts staan uit`);
  if (demoAccountsOn()) {
    const { resetDemo } = await import("../demo-seed");
    const demosite = isDemo();
    await resetDemo({ demosite });
    console.info(`[demo] demo-accounts klaargezet${demosite ? "" : " (inloggen met DEMO_CODE)"}`);
    const hours = Number(process.env.DEMO_RESET_HOURS || 24);
    if (hours > 0) setInterval(() => resetDemo({ demosite }).catch((e) => console.error("[demo] herstellen mislukt", e)), hours * 3_600_000).unref();
  } else {
    // DEMO_CODE weer uitgezet: de demo-accounts opruimen, zodat er geen verzonnen ondernemers tussen de echte staan.
    const { removeDemoAccounts } = await import("../demo-seed");
    await removeDemoAccounts();
  }
}

/** Zonder database kan de app niet werken: dan stoppen, zodat Docker de container opnieuw start. */
export async function bootstrapOrExit() {
  try {
    await bootstrap();
  } catch (err) {
    console.error("[db] opstarten mislukt", err);
    process.exit(1);
  }
}
