import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { PageTitle } from "@/components/portal-ui";
import { requireCoach } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { allSteps, phases, stepStates } from "@/lib/steps";
import { Card } from "@/components/portal-ui";
import { InviteUserForm } from "./beheer/invite-form";
import { setTrajectEnded } from "./actions";

export default async function CoachHome() {
  const coach = await requireCoach();
  const clients = await db
    .select()
    .from(schema.users)
    .where(coach.role === "admin" ? eq(schema.users.role, "ondernemer") : and(eq(schema.users.role, "ondernemer"), eq(schema.users.coachId, coach.id)))
    .orderBy(schema.users.name);
  // Voortgang over alle stappen van de route (zelfde telling als het dashboard van de ondernemer).
  // Na het traject alleen inzage als de ondernemer dat zelf heeft aangezet (beheer ziet alles).
  const inzage = (c: (typeof clients)[number]) => coach.role === "admin" || !c.trajectEndedAt || c.coachAfterTraject;
  const progress = new Map(
    await Promise.all(clients.filter(inzage).map(async (c) => [c.id, stepStates(await getProgress(c.id))] as const)),
  );

  return (
    <>
      <PageTitle
        eyebrow="Coachomgeving"
        title={coach.role === "admin" ? "Alle ondernemers" : "Mijn ondernemers"}
        intro="Nodig ondernemers uit, zet fasen van de route voor ze open en bekijk hun voortgang, profiel en actieplan."
      />
      <Card className="mb-8">
        <h2 className="text-lg font-bold">Ondernemer uitnodigen</h2>
        <p className="mt-1 mb-5 text-sm text-ink-soft">
          Deelnemers kunnen zich niet zelf aanmelden. Na je uitnodiging krijgt de ondernemer een mail met een inloglink en word jij automatisch de coach.
        </p>
        <InviteUserForm admin={false} phases={phases.map((p) => ({ key: p.key, title: p.title }))} />
      </Card>
      {clients.length === 0 ? (
        <p className="text-ink-soft">
          Er zijn nog geen ondernemers aan je gekoppeld.
          {" "}Nodig hierboven je eerste ondernemer uit.
        </p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-5 py-3">Naam</th>
                <th className="hidden px-5 py-3 sm:table-cell">Laatst ingelogd</th>
                <th className="hidden px-5 py-3 md:table-cell">Open fasen</th>
                <th className="px-5 py-3">Voortgang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-paper/60">
                  <td className="px-5 py-4">
                    {inzage(c) ? (
                      <Link href={`/coach/${c.id}`} className="font-semibold text-brand-700 hover:underline">
                        {c.name}
                      </Link>
                    ) : (
                      <span className="font-semibold">{c.name}</span>
                    )}
                    <p className="text-xs text-ink-soft">{c.email}</p>
                    {c.trajectEndedAt && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          Traject afgerond{inzage(c) ? "" : " · inzage uitgezet door ondernemer"}
                        </span>
                        {!inzage(c) && (
                          <form action={setTrajectEnded.bind(null, c.id)}>
                            <input type="hidden" name="einde" value="0" />
                            <button className="font-semibold text-brand-700 hover:underline">Weer openen</button>
                          </form>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="hidden px-5 py-4 text-ink-soft sm:table-cell">
                    {c.lastLoginAt ? c.lastLoginAt.toLocaleDateString("nl-NL") : "Nog niet"}
                  </td>
                  <td className="hidden px-5 py-4 md:table-cell">
                    <div className="flex gap-1">
                      {phases.map((p, i) => (
                        <span
                          key={p.key}
                          title={`${p.title}: ${c.openPhases.includes(p.key) ? "open" : "dicht"}`}
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.openPhases.includes(p.key) ? "bg-brand-100 text-brand-700" : "bg-paper text-ink-soft/60"}`}
                        >
                          {i + 1}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {!progress.has(c.id) ? (
                      <span className="text-xs text-ink-soft">–</span>
                    ) : (
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-line">
                        <div className="h-2 rounded-full bg-brand-500" style={{ width: `${progress.get(c.id)?.percent ?? 0}%` }} />
                      </div>
                      <span className="text-xs text-ink-soft">
                        {progress.get(c.id)?.done ?? 0}/{allSteps.length}
                      </span>
                    </div>
                    )}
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
