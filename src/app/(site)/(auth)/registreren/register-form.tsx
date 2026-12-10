"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { register } from "../actions";

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="Je naam">
        <input name="name" required autoComplete="name" className={inputClass} />
      </Field>
      <Field label="E-mailadres">
        <input name="email" type="email" required autoComplete="email" className={inputClass} />
      </Field>
      <label className="flex gap-3 text-sm text-ink-soft">
        <input name="consent" type="checkbox" required className="mt-0.5 size-4 accent-brand-600" />
        <span>
          Ik ga akkoord met de verwerking van mijn gegevens zoals beschreven in de{" "}
          <Link href="/privacy" target="_blank" className="font-semibold text-brand-700 underline">
            privacyverklaring
          </Link>
          .
        </span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Account aanmaken</SubmitButton>
    </form>
  );
}
