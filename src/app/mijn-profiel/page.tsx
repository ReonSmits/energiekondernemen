import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProfielSite } from "@/components/profiel-site/profiel-site";
import { audit, canAccessClient, requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { buildProfielData } from "@/lib/profiel-data";
import { setActionStatus } from "../portal/actions";
import { PdfMenu } from "./pdf-menu";

export const metadata: Metadata = { title: "Mijn persoonlijke profiel", robots: { index: false } };

export default async function MijnProfielPage({ searchParams }: PageProps<"/mijn-profiel">) {
  const viewer = await requireUser();
  const sp = await searchParams;
  const subjectId = typeof sp.ondernemer === "string" && /^[0-9a-f-]{36}$/.test(sp.ondernemer) ? sp.ondernemer : viewer.id;
  if (!(await canAccessClient(viewer, subjectId))) notFound();
  const [subject] = await db.select().from(schema.users).where(eq(schema.users.id, subjectId));
  if (!subject) notFound();
  const readOnly = subject.id !== viewer.id;
  if (readOnly) await audit(viewer.id, subject.id, "profielpagina-bekeken");

  const data = await buildProfielData(subject, { readOnly });

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-[#26160f]/95 px-4 py-2.5 text-sm text-white backdrop-blur print:hidden">
        <Link href={readOnly ? `/coach/${subject.id}` : "/portal"} className="font-semibold hover:underline">
          ← {readOnly ? "Terug naar de ondernemer" : "Terug naar mijn omgeving"}
        </Link>
        <span className="flex gap-2">
          <PdfMenu ondernemer={readOnly ? subject.id : undefined} />
        {!readOnly && (
          <span className="flex gap-2">
            <Link href="/portal/verhaal" className="rounded-full bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20">
              Teksten aanpassen
            </Link>
            <Link href="/portal/delen" className="rounded-full bg-sun-400 px-3 py-1.5 font-semibold text-ink hover:bg-sun-300">
              Delen
            </Link>
          </span>
        )}
        </span>
      </div>
      <main id="inhoud">
        <ProfielSite d={data} setStatus={setActionStatus} />
      </main>
    </>
  );
}
