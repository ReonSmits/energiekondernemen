"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { requestLogin } from "../actions";

export function LoginForm() {
  const [state, action] = useActionState(requestLogin, undefined);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="E-mailadres">
        <input name="email" type="email" required autoComplete="email" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Stuur mij een inloglink</SubmitButton>
    </form>
  );
}
