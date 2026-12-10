"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass, SubmitButton } from "@/components/forms";
import { saveCoachSettings } from "../actions";

export function CoachSettingsForm({ name, prompt, custom, enabled, model }: { name: string; prompt: string; custom: boolean; enabled: boolean; model: string }) {
  const [state, action] = useActionState(saveCoachSettings, undefined);
  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-ink-soft">
        {enabled ? `Status: aan (model ${model}).` : "Status: uit. Zet ANTHROPIC_API_KEY in de omgeving om de digitale coach aan te zetten."}{" "}
        {custom ? "Er is een eigen prompt ingesteld." : "De standaardprompt wordt gebruikt."} Gebruik {"{{naam}}"} in de prompt voor de naam van de coach.
      </p>
      <Field label="Naam van de digitale coach">
        <input name="name" defaultValue={name} maxLength={60} className={inputClass} />
      </Field>
      <Field label="Prompt" hint="De instructie voor de digitale coach: toon, werkwijze en grenzen. Het profiel van de ondernemer wordt automatisch meegegeven.">
        <textarea name="prompt" defaultValue={prompt} rows={16} className={`${inputClass} font-mono text-sm`} />
      </Field>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton>Opslaan</SubmitButton>
        {custom && (
          <button name="reset" value="1" className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:bg-paper">
            Standaard herstellen
          </button>
        )}
      </div>
    </form>
  );
}
