import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionList } from "@/components/action-list";
import { Field, SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card } from "@/components/portal-ui";
import { ReportView } from "@/components/report-view";
import { audit, canAccessClient, requireCoach } from "@/lib/auth";
import { getActions, getAssessment, getNotes, getProgress, getReport } from "@/lib/data";
import { db, schema } from "@/lib/db";
import type { IntakeData } from "@/lib/instruments/intake";
import { aanleidingen } from "@/lib/instruments/intake";
import { addCoachAction, addNote, saveCoachAdvice, setOpenPhases, setTrajectEnded } from "../actions";
import { phases, stepStates } from "@/lib/steps";
import { emptyCoachAdvies, getCoachAdvice, hasCoachAdvies } from "@/lib/coach-advice";
import { Schrijfhulp } from "@/components/schrijfhulp";

export default async function ClientPage({ params }: PageProps<"/coach/[id]">) {
  const { id } = await params;
  const coach = await requireCoach();
  if (!/^[0-9a-f-]{36}$/.test(id) || !(await canAccessClient(coach, id))) notFound();
  const [client] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!client) notFound();
  await audit(coach.id, id, "profiel-bekeken");

  const [{ input, report }, actions, notes, intake, saved] = await Promise.all([
    getReport(id, client.name),
    getActions(id),
    getNotes(id),
    getAssessment<IntakeData>(id, "intake"),
    getCoachAdvice(id),
  ]);
  const advies = saved?.advies ?? emptyCoachAdvies;
  const { state } = stepStates(await getProgress(id));
  const first = client.name.split(" ")[0];

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <details open={!hasCoachAdvies(saved?.advies)} className="group mb-8 rounded-3xl border border-brand-100 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-lg font-bold">Jouw advies voor {first}</span>
              <span className="block text-sm text-ink-soft">
                {hasCoachAdvies(saved?.advies)
                  ? `Staat op de profielpagina · bijgewerkt ${saved!.updatedAt.toLocaleDateString("nl-NL")} door ${saved!.author}`
                  : "Komt als ‘Advies van mijn coach’ op de profielpagina en in de PDF"}
              </span>
            </span>
            <span className="text-sm font-semibold text-brand-700 group-open:hidden">Bewerken</span>
          </summary>
          <form action={saveCoachAdvice.bind(null, id)} className="space-y-5 border-t border-line px-6 py-6">
            <Field
              label={`Persoonlijke boodschap aan ${first}`}
              hint="Een paar zinnen in je eigen woorden. Wat wil je meegeven?"
              hulp={<Schrijfhulp veld="coach.boodschap" target="boodschap" ondernemerId={id} profielGedeeld={!!client.aiConsentAt} />}
            >
              <textarea name="boodschap" defaultValue={advies.boodschap} maxLength={2000} rows={4} className={inputClass} />
            </Field>
            <Field
              label={`Wat ik in ${first} zie`}
              hint="Kwaliteiten en kracht die jij als coach ziet, ook als die zelf ze nog niet ziet."
              hulp={<Schrijfhulp veld="coach.kracht" target="kracht" ondernemerId={id} profielGedeeld={!!client.aiConsentAt} />}
            >
              <textarea name="kracht" defaultValue={advies.kracht} maxLength={1500} rows={3} className={inputClass} />
            </Field>
            <div className="grid gap-4 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2 rounded-2xl bg-paper p-4">
                  <p className="text-sm font-semibold">Advies {i + 1}</p>
                  <input name={`titel.${i}`} defaultValue={advies.adviezen[i]?.titel} maxLength={140} placeholder="Kort en concreet" className={`${inputClass} text-sm`} aria-label={`Advies ${i + 1}, titel`} />
                  <textarea name={`tekst.${i}`} defaultValue={advies.adviezen[i]?.tekst} maxLength={1200} rows={4} placeholder="Waarom, en hoe pak je het aan?" className={`${inputClass} text-sm`} aria-label={`Advies ${i + 1}, toelichting`} />
                  <Schrijfhulp veld="coach.advies" target={`tekst.${i}`} onderwerpVeld={`titel.${i}`} onderwerp="Advies" ondernemerId={id} profielGedeeld={!!client.aiConsentAt} />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                <input type="checkbox" name="notify" className="accent-brand-600" /> Stuur {first} een e-mailmelding
              </label>
              <SubmitButton>Advies opslaan</SubmitButton>
            </div>
          </form>
        </details>
        <ReportView input={input} report={report} adopted={new Set(actions.map((a) => a.key ?? ""))} />
      </div>
      <aside className="space-y-5 xl:sticky xl:top-6 xl:self-start">
        <Link
          href={`/mijn-profiel?ondernemer=${client.id}`}
          className="flex items-center justify-between rounded-3xl bg-ink px-5 py-4 text-sm font-semibold text-white hover:bg-black"
        >
          Bekijk de persoonlijke profielpagina <span aria-hidden>→</span>
        </Link>
        {client.role === "ondernemer" && (
          <Card className="p-5!">
            <h2 className="font-bold">Fasen van de route</h2>
            <p className="mt-1 text-xs text-ink-soft">
              Zet een fase open als jullie de vorige hebben besproken. Alleen open fasen kan {first} invullen.
            </p>
            <form action={setOpenPhases.bind(null, id)} className="mt-3 space-y-2">
              {phases.map((p, i) => {
                const klaar = p.steps.filter((st) => state(st.key) === "afgerond").length;
                return (
                  <label key={p.key} className="flex items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">
                      <input type="checkbox" name="fase" value={p.key} defaultChecked={client.openPhases.includes(p.key)} className="accent-brand-600" />
                      <span className="font-semibold">
                        {i + 1} · {p.title}
                      </span>
                    </span>
                    <span className="text-xs text-ink-soft">
                      {klaar}/{p.steps.length} klaar
                    </span>
                  </label>
                );
              })}
              <label className="flex items-center gap-2 pt-1 text-xs text-ink-soft">
                <input type="checkbox" name="notify" defaultChecked className="accent-brand-600" /> Mail {first} als er een fase bij komt
              </label>
              <SubmitButton className="w-full py-2! text-sm">Opslaan</SubmitButton>
            </form>
          </Card>
        )}
        {client.role === "ondernemer" && (
          <Card className="p-5!">
            <h2 className="font-bold">Traject</h2>
            {client.trajectEndedAt ? (
              <>
                <p className="mt-1 text-sm text-ink-soft">
                  Afgerond op {client.trajectEndedAt.toLocaleDateString("nl-NL")}. {first} houdt de omgeving. Jij kijkt mee, tot {first} dat zelf uitzet.
                </p>
                <form action={setTrajectEnded.bind(null, id)} className="mt-3">
                  <input type="hidden" name="einde" value="0" />
                  <SubmitButton className="w-full py-2! text-sm">Traject weer openen</SubmitButton>
                </form>
              </>
            ) : (
              <>
                <p className="mt-1 text-xs text-ink-soft">
                  Na afronden houdt {first} de omgeving, met alle fasen open, ook fase 4 · Na het traject voor doelen en reflectie. Jij blijft meekijken, tenzij {first} dat
                  zelf uitzet.
                </p>
                <form action={setTrajectEnded.bind(null, id)} className="mt-3">
                  <input type="hidden" name="einde" value="1" />
                  <SubmitButton className="w-full py-2! text-sm">Traject afronden</SubmitButton>
                </form>
              </>
            )}
          </Card>
        )}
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
            <Schrijfhulp veld="coach.bericht" target="body" ondernemerId={id} profielGedeeld={!!client.aiConsentAt} />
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
            <Schrijfhulp veld="coach.actie" target="description" onderwerpVeld="title" onderwerp="Actie" ondernemerId={id} profielGedeeld={!!client.aiConsentAt} />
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
