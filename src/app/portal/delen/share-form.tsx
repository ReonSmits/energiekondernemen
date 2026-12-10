"use client";

import { useActionState, useState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { saveShare } from "./actions";

type Props = { exists: boolean; welzijn: boolean; prive: boolean; geldig: string; minLength: number };

export function ShareForm({ exists, welzijn, prive, geldig, minLength }: Props) {
  const [state, action] = useActionState(saveShare, undefined);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-5">
      <Field
        label={exists ? "Nieuw wachtwoord (optioneel)" : "Kies een wachtwoord"}
        hint={exists ? "Laat leeg om je huidige wachtwoord te houden." : `Minimaal ${minLength} tekens. Iets dat je makkelijk kunt doorgeven, maar niet te raden is.`}
      >
        <div className="flex gap-2">
          <input
            name="password"
            type={show ? "text" : "password"}
            minLength={minLength}
            required={!exists}
            autoComplete="new-password"
            className={inputClass}
          />
          <button type="button" onClick={() => setShow((v) => !v)} className="shrink-0 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-paper">
            {show ? "Verberg" : "Toon"}
          </button>
        </div>
      </Field>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold">Wat mag de ander zien?</legend>
        <p className="text-sm text-ink-soft">
          Altijd zichtbaar (als je ze hebt ingevuld): je verhaal, ondernemersstijl, kernwaarden, ikigai, het zakelijke deel van je drieluik en je actieplan.
        </p>
        <label className="flex gap-3 rounded-xl border border-line p-3 text-sm">
          <input type="checkbox" name="welzijn" defaultChecked={welzijn} className="mt-0.5 size-4 accent-brand-600" />
          <span>
            <span className="font-semibold">Hoe het met me gaat</span>
            <span className="block text-ink-soft">Je QuickScan, je levenswiel en het advies uit de analyse.</span>
          </span>
        </label>
        <label className="flex gap-3 rounded-xl border border-line p-3 text-sm">
          <input type="checkbox" name="prive" defaultChecked={prive} className="mt-0.5 size-4 accent-brand-600" />
          <span>
            <span className="font-semibold">Het privédeel van mijn drieluik</span>
            <span className="block text-ink-soft">Standaard deel je alleen het zakelijke deel.</span>
          </span>
        </label>
      </fieldset>

      <Field label={exists ? "Hoe lang werkt de link, vanaf nu?" : "Hoe lang werkt de link?"}>
        <select name="geldig" defaultValue={geldig} className={inputClass}>
          <option value="30">30 dagen</option>
          <option value="90">90 dagen</option>
          <option value="365">Een jaar</option>
          <option value="geen">Tot ik het uitzet</option>
        </select>
      </Field>

      <FormMessage state={state} />
      <SubmitButton>{exists ? "Opslaan" : "Maak mijn deellink"}</SubmitButton>
    </form>
  );
}
