"use client";

import { useActionState, useRef, useEffect } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { inviteFeedback } from "../actions";

export function InviteForm() {
  const [state, action] = useActionState(inviteFeedback, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && "ok" in state) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Naam">
        <input name="name" required className={inputClass} />
      </Field>
      <Field label="E-mailadres">
        <input name="email" type="email" required className={inputClass} />
      </Field>
      <Field label="Relatie tot jou">
        <select name="relation" required className={inputClass} defaultValue="">
          <option value="" disabled>
            Kies…
          </option>
          <option value="zakenpartner">Zakenpartner</option>
          <option value="medewerker">Medewerker</option>
          <option value="klant">Klant of opdrachtgever</option>
          <option value="partner">Partner</option>
          <option value="vriend">Vriend of familie</option>
          <option value="anders">Anders</option>
        </select>
      </Field>
      <div className="flex items-end">
        <SubmitButton className="w-full">Uitnodiging versturen</SubmitButton>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  );
}
