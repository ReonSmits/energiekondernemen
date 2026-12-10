import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProfielSite } from "@/components/profiel-site/profiel-site";
import { canAccessClient, requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { buildProfielData } from "@/lib/profiel-data";
import { setActionStatus } from "../../portal/actions";

// De versie van de profielpagina die /mijn-profiel/pdf omzet naar een PDF.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Persoonlijk profiel", robots: { index: false } };

export default async function AfdrukPage({ searchParams }: PageProps<"/mijn-profiel/afdruk">) {
  const viewer = await requireUser();
  const sp = await searchParams;
  const subjectId = typeof sp.ondernemer === "string" && /^[0-9a-f-]{36}$/.test(sp.ondernemer) ? sp.ondernemer : viewer.id;
  if (!(await canAccessClient(viewer, subjectId))) notFound();
  const [subject] = await db.select().from(schema.users).where(eq(schema.users.id, subjectId));
  if (!subject) notFound();
  const data = await buildProfielData(subject, { readOnly: true, shared: { welzijn: sp.welzijn === "1", prive: sp.prive === "1" } });
  return <ProfielSite d={{ ...data, pdf: true }} setStatus={setActionStatus} />;
}
