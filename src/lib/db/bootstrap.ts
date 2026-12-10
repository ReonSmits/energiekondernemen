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
}
