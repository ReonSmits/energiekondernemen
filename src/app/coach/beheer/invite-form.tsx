"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { inviteUser } from "../actions";

export function InviteUserForm({ coaches }: { coaches: { id: string; name: string }[] }) {
  const [state, action] = useActionState(inviteUser, undefined);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Field label="Naam">
        <input name="name" required className={inputClass} />
      </Field>
      <Field label="E-mailadres">
        <input name="email" type="email" required className={inputClass} />
      </Field>
      <Field label="Rol">
        <select name="role" className={inputClass} defaultValue="ondernemer">
          <option value="ondernemer">Ondernemer</option>
          <option value="coach">Coach</option>
          <option value="admin">Beheerder</option>
        </select>
      </Field>
      <Field label="Coach">
        <select name="coachId" className={inputClass} defaultValue="">
          <option value="">Geen</option>
          {coaches.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="md:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-4">
        <SubmitButton>Uitnodigen</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
