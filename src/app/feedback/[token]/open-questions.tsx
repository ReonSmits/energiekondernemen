"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { submitOpenAnswers } from "./actions";

export function OpenQuestions({ token, subject }: { token: string; subject: string }) {
  const [state, action] = useActionState(submitOpenAnswers.bind(null, token), {} as { ok?: boolean; error?: string });
  if (state.ok) return <p className="mt-6 rounded-2xl bg-emerald-50 p-4 text-emerald-900">Dank je wel, ook voor je woorden.</p>;
  const first = subject.split(" ")[0];
  return (
    <form action={action} className="mt-8 space-y-5 text-left">
      <div>
        <h2 className="text-xl font-bold">Nog twee open vragen (niet verplicht)</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {first} ziet je woorden zonder je naam, samen met die van de anderen, en pas als minstens drie mensen feedback hebben gegeven.
          Schrijf het daarom zo dat het niet direct naar jou te herleiden is.
        </p>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Wat waardeer je het meest aan {first} als ondernemer?</span>
        <textarea name="waardering" maxLength={1000} rows={3} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Wat zou {first} meer, minder of anders kunnen doen?</span>
        <textarea name="groei" maxLength={1000} rows={3} className={inputClass} />
      </label>
      {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      <div className="flex justify-end">
        <SubmitButton>Versturen</SubmitButton>
      </div>
    </form>
  );
}
