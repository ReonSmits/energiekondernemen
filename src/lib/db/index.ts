import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;
const globalForDb = globalThis as unknown as { db?: DB };

// De verbinding wordt pas bij het eerste gebruik opgezet, zodat `next build` geen database nodig heeft.
function instance(): DB {
  if (globalForDb.db) return globalForDb.db;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL ontbreekt");
  globalForDb.db = drizzle(postgres(url, { max: 10, onnotice: () => {} }), { schema });
  return globalForDb.db;
}

export const db = new Proxy({} as DB, {
  get(_, prop) {
    const target = instance();
    const value = Reflect.get(target, prop, target);
    return typeof value === "function" ? value.bind(target) : value;
  },
});

export { schema };
