import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { PageTitle } from "@/components/portal-ui";
import { requireCoach } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { allSteps, stepStates } from "@/lib/steps";

export default async function CoachHome() {
  const coach = await requireCoach();
  const clients = await db
    .select()
    .from(schema.users)
    .where(coach.role === "admin" ? eq(schema.users.role, "ondernemer") : and(eq(schema.users.role, "ondernemer"), eq(schema.users.coachId, coach.id)))
    .orderBy(schema.users.name);
  // Voortgang over alle stappen van de route (zelfde telling als het dashboard van de ondernemer).
  const progress = new Map(await Promise.all(clients.map(async (c) => [c.id, stepStates(await getProgress(c.id))] as const)));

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
                        <div className="h-2 rounded-full bg-brand-500" style={{ width: `${progress.get(c.id)?.percent ?? 0}%` }} />
                      </div>
                      <span className="text-xs text-ink-soft">
                        {progress.get(c.id)?.done ?? 0}/{allSteps.length}
                      </span>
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
