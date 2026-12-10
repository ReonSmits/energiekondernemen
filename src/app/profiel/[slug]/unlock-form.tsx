"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { unlockProfile } from "./actions";

export function UnlockForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(unlockProfile.bind(null, slug), undefined);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="Wachtwoord">
        <input name="password" type="password" required autoFocus autoComplete="off" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Bekijk het profiel</SubmitButton>
    </form>
  );
}
