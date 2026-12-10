import type { Metadata } from "next";
import { Field, SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { aanleidingen, emptyIntake, fases, type IntakeData } from "@/lib/instruments/intake";
import { saveIntake } from "../actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Over jou" };

export default async function IntakePage() {
  const user = await requireStep("intake");
  const d = (await getAssessment<IntakeData>(user.id, "intake"))?.data ?? emptyIntake;
  const area = `${inputClass} min-h-28`;

  return (
    <>
      <PageTitle
        eyebrow="Stap 1"
        title="Over jou en je bedrijf"
        intro="Met deze informatie maken we je advies persoonlijk. Alleen jij en je coach kunnen dit zien."
      />
      <form action={saveIntake} className="space-y-6">
        <Card className="grid gap-5 sm:grid-cols-2">
          <Field label="Naam van je bedrijf">
            <input name="bedrijfsnaam" defaultValue={d.bedrijfsnaam} className={inputClass} />
          </Field>
          <Field label="Branche of sector" info="Zo kan je coach je situatie vergelijken met die van andere ondernemers in jouw branche.">
            <input name="sector" defaultValue={d.sector} placeholder="Bijv. bouw, retail, zakelijke dienstverlening" className={inputClass} />
          </Field>
          <Field label="Hoeveel jaar ben je ondernemer?">
            <input name="jarenOndernemer" type="number" min={0} max={70} defaultValue={d.jarenOndernemer} className={inputClass} />
          </Field>
          <Field label="Hoeveel uur werk je gemiddeld per week?" info="Tel alles mee: klantwerk, administratie, mails en appjes in de avond. Werk je 55 uur of meer, dan nemen we dat mee in je advies.">
            <input name="urenPerWeek" type="number" min={0} max={120} defaultValue={d.urenPerWeek} className={inputClass} />
          </Field>
          <Field label="Aantal medewerkers">
            <select name="medewerkers" defaultValue={d.medewerkers} className={inputClass}>
              <option value="">Kies…</option>
              <option value="0">Geen, ik werk alleen</option>
              <option value="1-4">1 tot 4</option>
              <option value="5-19">5 tot 19</option>
              <option value="20+">20 of meer</option>
            </select>
          </Field>
          <Field label="In welke fase zit je bedrijf?" info="Twijfel je tussen twee fases? Kies de fase die het beste past bij waar je de meeste tijd aan kwijt bent.">
            <select name="fase" defaultValue={d.fase} className={inputClass}>
              <option value="">Kies…</option>
              {Object.entries(fases).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        </Card>

        <Card>
          <fieldset>
            <legend className="text-lg font-bold">Waarom ben je hier?</legend>
            <p className="mt-1 text-sm text-ink-soft">Kies wat op jou van toepassing is.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {aanleidingen.map((a) => {
                const health = "health" in a;
                return (
                  <label
                    key={a.key}
                    className="flex cursor-pointer gap-3 rounded-2xl border border-line p-4 text-sm has-checked:border-brand-400 has-checked:bg-brand-50"
                  >
                    <input type="checkbox" name="aanleiding" value={a.key} defaultChecked={d.aanleiding.includes(a.key)} className="mt-0.5 size-4 accent-brand-600" />
                    <span>
                      {a.label}
                      {health && <span className="mt-1 block text-xs text-ink-soft">Dit is een gezondheidsgegeven. Zie hieronder.</span>}
                    </span>
                  </label>
                );
              })}
            </div>
            {!user.healthConsentAt && (
              <label className="mt-4 flex gap-3 rounded-2xl bg-paper p-4 text-sm text-ink-soft">
                <input type="checkbox" name="healthConsent" className="mt-0.5 size-4 accent-brand-600" />
                <span>
                  Ik geef uitdrukkelijk toestemming om het gegeven over arbeidsongeschiktheid te verwerken, uitsluitend voor mijn
                  coachtraject. Ik kan deze toestemming altijd intrekken. Zonder deze toestemming wordt die keuze niet opgeslagen.
                </span>
              </label>
            )}
          </fieldset>
        </Card>

        <Card className="space-y-5">
          <Field
            label="Waar loop je op dit moment het meest tegenaan?"
            hint="Je hoeft geen medische details te delen."
            info="Bijvoorbeeld: ‘Ik ben altijd moe en heb geen overzicht meer over mijn financiën’ of ‘Mijn bedrijf groeit, maar ik kom zelf niet meer aan het vak toe’."
            hulp={<Schrijfhulp veld="intake.uitdaging" target="uitdaging" />}
          >
            <textarea name="uitdaging" defaultValue={d.uitdaging} className={area} />
          </Field>
          <Field
            label="Waar wil je over drie jaar staan, zakelijk en privé?"
            info="Denk aan een gewone week over drie jaar. Wat doe je, met wie, hoeveel uur, en hoe voel je je? Het mag nog vaag zijn."
            hulp={<Schrijfhulp veld="intake.ambitie" target="ambitie" />}
          >
            <textarea name="ambitie" defaultValue={d.ambitie} className={area} />
          </Field>
          <Field
            label="Wat wil je bereiken met coaching?"
            info="Wat moet er anders zijn als het traject klaar is? Bijvoorbeeld: ‘weer plezier in mijn werk’, ‘rust in mijn hoofd’ of ‘een plan voor de komende jaren’."
            hulp={<Schrijfhulp veld="intake.doelCoaching" target="doelCoaching" />}
          >
            <textarea name="doelCoaching" defaultValue={d.doelCoaching} className={area} />
          </Field>
        </Card>

        <div className="flex justify-end">
          <SubmitButton>Opslaan en verder</SubmitButton>
        </div>
      </form>
    </>
  );
}
