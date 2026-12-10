"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { inviteUser } from "../actions";

/**
 * Uitnodigen. Een coach nodigt alleen ondernemers uit (die automatisch aan hem of haar gekoppeld worden);
 * een beheerder kiest ook de rol en de coach.
 */
export function InviteUserForm({
  coaches,
  phases,
  admin = true,
}: {
  coaches?: { id: string; name: string }[];
  phases: { key: string; title: string }[];
  admin?: boolean;
}) {
  const [state, action] = useActionState(inviteUser, undefined);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Field label="Naam">
        <input name="name" required className={inputClass} />
      </Field>
      <Field label="E-mailadres">
        <input name="email" type="email" required className={inputClass} />
      </Field>
      {admin && (
        <>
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
              {coaches?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </>
      )}
      <fieldset className="md:col-span-2 lg:col-span-4">
        <legend className="mb-2 text-sm font-semibold">Fasen die meteen openstaan {admin && <span className="font-normal text-ink-soft">(alleen voor ondernemers)</span>}</legend>
        <div className="flex flex-wrap gap-4">
          {phases.map((p, i) => (
            <label key={p.key} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="fase" value={p.key} defaultChecked={i === 0} className="accent-brand-600" />
              Fase {i + 1} · {p.title}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="md:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-4">
        <SubmitButton>Uitnodigen</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
