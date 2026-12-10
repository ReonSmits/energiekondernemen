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
import { Logo } from "@/components/logo";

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
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 text-sm backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <span className="flex items-center gap-4">
            <Link href={readOnly ? `/coach/${subject.id}` : "/portal"} aria-label={readOnly ? "Terug naar de ondernemer" : "Terug naar mijn omgeving"}>
              <Logo />
            </Link>
            <Link href={readOnly ? `/coach/${subject.id}` : "/portal"} className="hidden font-semibold text-ink-soft hover:text-ink sm:inline">
              ← {readOnly ? "Terug naar de ondernemer" : "Mijn omgeving"}
            </Link>
          </span>
          <span className="flex gap-2">
            <PdfMenu ondernemer={readOnly ? subject.id : undefined} />
            {!readOnly && (
              <>
                <Link href="/portal/verhaal" className="rounded-full bg-paper px-3 py-1.5 font-semibold ring-1 ring-line hover:bg-brand-50">
                  Teksten aanpassen
                </Link>
                <Link href="/portal/delen" className="rounded-full bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700">
                  Delen
                </Link>
              </>
            )}
          </span>
        </div>
      </header>
      <main id="inhoud">
        <ProfielSite d={data} setStatus={setActionStatus} />
      </main>
    </>
  );
}
