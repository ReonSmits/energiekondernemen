import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProfielSite } from "@/components/profiel-site/profiel-site";
import type { ProfielSiteData } from "@/components/profiel-site/types";
import { audit, canAccessClient, requireUser } from "@/lib/auth";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { getActions, getReport, loadVerdieping } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { ikigaiDelen, levensgebieden } from "@/lib/instruments/verdieping";
import { styleKeys, styles } from "@/lib/instruments/profiel";
import { qsThemeKeys, qsThemes, signal, signalLabel } from "@/lib/instruments/quickscan";
import { setActionStatus } from "../portal/actions";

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

  const [{ input, report }, v, actions, coach, ai] = await Promise.all([
    getReport(subject.id, subject.name),
    loadVerdieping(subject.id),
    getActions(subject.id),
    subject.coachId ? db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, subject.coachId)) : Promise.resolve([]),
    getCoachConfig(),
  ]);

  const p = input.profiel;
  const fb = input.feedback.scores;
  const data: ProfielSiteData = {
    naam: subject.name,
    voornaam: subject.name.split(" ")[0],
    readOnly,
    coachName: coach[0]?.name ?? null,
    digitaleCoach: aiEnabled(subject) ? ai.naam : null,
    verhaal: v.verhaal,
    stijl: p
      ? {
          dominant: { ...styles[p.dominant], strengths: [...styles[p.dominant].strengths], pitfalls: [...styles[p.dominant].pitfalls] },
          secondary: styles[p.secondary].name,
          bars: styleKeys.map((k) => ({ key: k, name: styles[k].name, color: styles[k].color, self: p.scores[k], others: fb ? fb[k] : null })),
          respondents: fb ? input.feedback.respondents : 0,
        }
      : null,
    quickscan: input.quickscan
      ? qsThemeKeys.map((k) => {
          const score = input.quickscan![k];
          return { key: k, name: qsThemes[k].name, score, signal: signal(score), label: signalLabel[signal(score)] };
        })
      : null,
    kernwaarden: input.kernwaarden?.core.length
      ? {
          core: input.kernwaarden.core,
          overig: input.kernwaarden.selected.filter((x) => !input.kernwaarden!.core.includes(x)),
          kompas: input.kernwaarden.kompas,
        }
      : null,
    levenswiel: v.levenswiel
      ? { gebieden: levensgebieden.map((g) => ({ label: g.label, ...v.levenswiel!.scores[g.key] })), volgendeStap: v.levenswiel.volgendeStap }
      : null,
    ikigai: v.ikigai ? { ...v.ikigai, labels: Object.fromEntries(ikigaiDelen.map((d) => [d.key, d.label])) } : null,
    drieluik: v.drieluik,
    doelen: v.doelen,
    doelActies: Object.fromEntries(
      actions.filter((a) => a.key?.startsWith("doel:")).map((a) => [a.key!, { id: a.id, title: a.title, status: a.status }]),
    ),
    advies: report.actions.slice(0, 3).map((a) => ({ title: a.title, why: a.why, steps: a.steps })),
    completeness: report.completeness,
  };

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-[#26160f]/95 px-4 py-2.5 text-sm text-white backdrop-blur print:hidden">
        <Link href={readOnly ? `/coach/${subject.id}` : "/portal"} className="font-semibold hover:underline">
          ← {readOnly ? "Terug naar de ondernemer" : "Terug naar mijn omgeving"}
        </Link>
        {!readOnly && (
          <Link href="/portal/verhaal" className="rounded-full bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20">
            Teksten aanpassen
          </Link>
        )}
      </div>
      <main id="inhoud">
        <ProfielSite d={data} setStatus={setActionStatus} />
      </main>
    </>
  );
}
