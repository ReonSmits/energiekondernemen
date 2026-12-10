import { and, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { PageTitle } from "@/components/portal-ui";
import { requireCoach } from "@/lib/auth";
import { db, schema } from "@/lib/db";

export default async function CoachHome() {
  const coach = await requireCoach();
  const clients = await db
    .select()
    .from(schema.users)
    .where(coach.role === "admin" ? eq(schema.users.role, "ondernemer") : and(eq(schema.users.role, "ondernemer"), eq(schema.users.coachId, coach.id)))
    .orderBy(schema.users.name);
  const ids = clients.map((c) => c.id);
  const progress = ids.length
    ? await db
        .select({ userId: schema.assessments.userId, module: schema.assessments.module, status: schema.assessments.status })
        .from(schema.assessments)
        .where(inArray(schema.assessments.userId, ids))
    : [];
  const doneCount = (id: string) => progress.filter((p) => p.userId === id && p.status === "afgerond").length;

  return (
    <>
      <PageTitle
        eyebrow="Coachomgeving"
        title={coach.role === "admin" ? "Alle ondernemers" : "Mijn ondernemers"}
        intro="Bekijk de voortgang, het persoonlijke profiel en het actieplan van je ondernemers."
      />
      {clients.length === 0 ? (
        <p className="text-ink-soft">
          Er zijn nog geen ondernemers aan je gekoppeld.
          {coach.role === "admin" && " Nodig ondernemers uit via Beheer."}
        </p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-5 py-3">Naam</th>
                <th className="hidden px-5 py-3 sm:table-cell">Laatst ingelogd</th>
                <th className="px-5 py-3">Voortgang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-paper/60">
                  <td className="px-5 py-4">
                    <Link href={`/coach/${c.id}`} className="font-semibold text-brand-700 hover:underline">
                      {c.name}
                    </Link>
                    <p className="text-xs text-ink-soft">{c.email}</p>
                  </td>
                  <td className="hidden px-5 py-4 text-ink-soft sm:table-cell">
                    {c.lastLoginAt ? c.lastLoginAt.toLocaleDateString("nl-NL") : "Nog niet"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-line">
                        <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(doneCount(c.id) / 5) * 100}%` }} />
                      </div>
                      <span className="text-xs text-ink-soft">{doneCount(c.id)}/5</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
