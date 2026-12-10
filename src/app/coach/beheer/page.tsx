import { desc, inArray } from "drizzle-orm";
import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireAdmin } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { updateUser } from "../actions";
import { InviteUserForm } from "./invite-form";
import { phases } from "@/lib/steps";
import { CoachSettingsForm } from "./coach-settings-form";
import { AI_MODEL, aiEnabled, aiLive, getCoachConfig } from "@/lib/ai/client";

export const metadata: Metadata = { title: "Beheer" };

export default async function BeheerPage() {
  await requireAdmin();
  const users = await db.select().from(schema.users).orderBy(desc(schema.users.createdAt));
  const coaches = await db
    .select({ id: schema.users.id, name: schema.users.name })
    .from(schema.users)
    .where(inArray(schema.users.role, ["coach", "admin"]));
  const ai = await getCoachConfig();
  const select = "rounded-lg border border-line bg-white px-2 py-1.5 text-sm";

  return (
    <>
      <PageTitle eyebrow="Beheer" title="Gebruikers" intro="Nodig ondernemers en coaches uit en koppel ondernemers aan een coach." />
      <Card>
        <h2 className="mb-5 text-lg font-bold">Iemand uitnodigen</h2>
        <InviteUserForm coaches={coaches} phases={phases.map((p) => ({ key: p.key, title: p.title }))} />
      </Card>
      <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-paper text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3">Naam</th>
              <th className="px-5 py-3">Rol</th>
              <th className="px-5 py-3">Coach</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3">
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-ink-soft">{u.email}</p>
                </td>
                <td className="px-5 py-3" colSpan={3}>
                  <form action={updateUser.bind(null, u.id)} className="flex flex-wrap items-center gap-3">
                    <select name="role" defaultValue={u.role} className={select} aria-label="Rol">
                      <option value="ondernemer">Ondernemer</option>
                      <option value="coach">Coach</option>
                      <option value="admin">Beheerder</option>
                    </select>
                    <select name="coachId" defaultValue={u.coachId ?? ""} className={select} aria-label="Coach">
                      <option value="">Geen coach</option>
                      {coaches
                        .filter((c) => c.id !== u.id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                    <button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:bg-paper">Opslaan</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="mt-8">
        <h2 className="mb-2 text-lg font-bold">Digitale coach</h2>
        <CoachSettingsForm name={ai.naam} prompt={ai.rawPrompt} custom={ai.custom} enabled={aiEnabled()} model={aiLive() ? AI_MODEL : "demo-antwoorden zonder AI"} />
      </Card>
    </>
  );
}
