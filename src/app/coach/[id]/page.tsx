import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionList } from "@/components/action-list";
import { SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card } from "@/components/portal-ui";
import { ReportView } from "@/components/report-view";
import { audit, canAccessClient, requireCoach } from "@/lib/auth";
import { getActions, getAssessment, getNotes, getReport } from "@/lib/data";
import { db, schema } from "@/lib/db";
import type { IntakeData } from "@/lib/instruments/intake";
import { aanleidingen } from "@/lib/instruments/intake";
import { addCoachAction, addNote } from "../actions";

export default async function ClientPage({ params }: PageProps<"/coach/[id]">) {
  const { id } = await params;
  const coach = await requireCoach();
  if (!/^[0-9a-f-]{36}$/.test(id) || !(await canAccessClient(coach, id))) notFound();
  const [client] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!client) notFound();
  await audit(coach.id, id, "profiel-bekeken");

  const [{ input, report }, actions, notes, intake] = await Promise.all([
    getReport(id, client.name),
    getActions(id),
    getNotes(id),
    getAssessment<IntakeData>(id, "intake"),
  ]);

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <ReportView input={input} report={report} adopted={new Set(actions.map((a) => a.key ?? ""))} />
      </div>
      <aside className="space-y-5 xl:sticky xl:top-6 xl:self-start">
        <Link
          href={`/mijn-profiel?ondernemer=${client.id}`}
          className="flex items-center justify-between rounded-3xl bg-ink px-5 py-4 text-sm font-semibold text-white hover:bg-black"
        >
          Bekijk de persoonlijke profielpagina <span aria-hidden>→</span>
        </Link>
        {intake && (
          <Card className="p-5! text-sm">
            <h2 className="font-bold">Intake</h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-xs text-ink-soft">Aanleiding</dt>
                <dd>{intake.data.aanleiding.map((k) => aanleidingen.find((a) => a.key === k)?.label).join("; ") || "–"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Uitdaging</dt>
                <dd className="whitespace-pre-line">{intake.data.uitdaging || "–"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Doel coaching</dt>
                <dd className="whitespace-pre-line">{intake.data.doelCoaching || "–"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Uren per week · medewerkers</dt>
                <dd>
                  {intake.data.urenPerWeek || "–"} · {intake.data.medewerkers || "–"}
                </dd>
              </div>
            </dl>
          </Card>
        )}
        <Card className="p-5!">
          <h2 className="font-bold">Bericht of notitie</h2>
          <p className="mt-1 text-xs text-ink-soft">Zichtbaar voor de ondernemer.</p>
          <form action={addNote.bind(null, id)} className="mt-3 space-y-3">
            <textarea name="body" required className={`${inputClass} min-h-28 text-sm`} />
            <label className="flex items-center gap-2 text-xs text-ink-soft">
              <input type="checkbox" name="notify" defaultChecked className="accent-brand-600" /> Stuur een e-mailmelding
            </label>
            <SubmitButton className="w-full py-2! text-sm">Plaatsen</SubmitButton>
          </form>
          {notes.length > 0 && (
            <ul className="mt-5 max-h-80 space-y-3 overflow-y-auto">
              {notes.map((n) => (
                <li key={n.id} className="rounded-xl bg-paper p-3 text-sm">
                  <p className="text-xs text-ink-soft">
                    {n.author} · {n.createdAt.toLocaleDateString("nl-NL")}
                  </p>
                  <p className="mt-1 whitespace-pre-line">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5!">
          <h2 className="font-bold">Actie toevoegen</h2>
          <form action={addCoachAction.bind(null, id)} className="mt-3 space-y-3">
            <input name="title" required placeholder="Titel" className={`${inputClass} text-sm`} />
            <textarea name="description" placeholder="Toelichting (optioneel)" className={`${inputClass} min-h-20 text-sm`} />
            <input name="dueDate" type="date" className={`${inputClass} text-sm`} aria-label="Deadline" />
            <SubmitButton className="w-full py-2! text-sm">Toevoegen</SubmitButton>
          </form>
        </Card>
        <Card className="p-5!">
          <h2 className="mb-4 font-bold">Actieplan ({actions.length})</h2>
          {actions.length ? <ActionList actions={actions} editable={false} /> : <p className="text-sm text-ink-soft">Nog geen acties.</p>}
        </Card>
      </aside>
    </div>
  );
}
