import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db, schema } from "./index";

export async function bootstrap() {
  const migrationsFolder = process.env.MIGRATIONS_DIR ?? path.join(process.cwd(), "drizzle");
  await migrate(db, { migrationsFolder });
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

  // Demomodus: demo-accounts herstellen bij elke start en daarna periodiek.
  if (process.env.DEMO_MODE === "true") {
    const { resetDemo } = await import("../demo-seed");
    await resetDemo();
    const hours = Number(process.env.DEMO_RESET_HOURS || 24);
    if (hours > 0) setInterval(() => resetDemo().catch((e) => console.error("[demo] herstellen mislukt", e)), hours * 3_600_000).unref();
  }
}
