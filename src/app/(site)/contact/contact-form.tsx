"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { Field, inputClass, SubmitButton } from "@/components/forms";
import { getChallenge, sendContactForm, type ContactFormState } from "@/lib/contact-actions";
import { solvePow, type PowSolution } from "@/lib/pow";

type Check = "idle" | "bezig" | "klaar" | "fout";

export function ContactForm() {
  const [state, action] = useActionState<ContactFormState, FormData>(sendContactForm, {});
  const [check, setCheck] = useState<Check>("idle");
  const [solution, setSolution] = useState<PowSolution | null>(null);
  const running = useRef(false);

  // De botcontrole start zodra iemand het formulier gebruikt, zodat hij klaar is bij het versturen.
  const verify = async () => {
    if (running.current) return;
    running.current = true;
    setCheck("bezig");
    try {
      const s = await solvePow(await getChallenge("form"));
      setSolution(s);
      setCheck(s ? "klaar" : "fout");
    } catch {
      setCheck("fout");
    } finally {
      running.current = false;
    }
  };

  // Een oplossing werkt één keer: na het versturen is voor een nieuwe poging een nieuwe nodig.
  const submit = (formData: FormData) => {
    action(formData);
    setSolution(null);
    setCheck("idle");
  };

  if (state.ok) {
    return (
      <div className="rounded-3xl bg-emerald-50 p-8 text-emerald-950" role="status">
        <p className="text-sm font-semibold text-emerald-700">Verstuurd</p>
        <h2 className="mt-1 text-2xl font-bold">Dank je wel voor je bericht</h2>
        <p className="mt-3">
          We nemen binnen twee werkdagen contact met je op, per mail of telefoon. Heb je haast? Bel ons gerust.
        </p>
      </div>
    );
  }

  const f = state.fields ?? {};
  return (
    <form action={submit} onFocusCapture={() => check === "idle" && verify()} className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Naam">
          <input name="naam" required autoComplete="name" defaultValue={f.naam} className={inputClass} />
        </Field>
        <Field label="E-mailadres">
          <input name="email" type="email" required autoComplete="email" defaultValue={f.email} className={inputClass} />
        </Field>
        <Field label="Telefoonnummer" hint="Optioneel. Dan kunnen we je ook bellen.">
          <input name="telefoon" type="tel" autoComplete="tel" defaultValue={f.telefoon} className={inputClass} />
        </Field>
        <Field label="Bedrijf" hint="Optioneel.">
          <input name="bedrijf" autoComplete="organization" defaultValue={f.bedrijf} className={inputClass} />
        </Field>
      </div>
      <Field label="Waar gaat het over?">
        <select name="onderwerp" defaultValue={f.onderwerp || "kennismaken"} className={inputClass}>
          <option value="kennismaken">Ik wil kennismaken met een coach</option>
          <option value="verzekeraar">Ik neem contact op namens een verzekeraar</option>
          <option value="anders">Iets anders</option>
        </select>
      </Field>
      <Field
        label="Je bericht"
        hint="Vertel kort waar je tegenaan loopt. Medische details zijn niet nodig."
        info="Bijvoorbeeld: ‘Ik heb een bouwbedrijf met vijf mensen en loop al maanden op mijn tenen. Ik zoek iemand om mee te sparren.’"
      >
        <textarea name="bericht" required minLength={10} rows={6} defaultValue={f.bericht} className={inputClass} />
      </Field>

      {/* Honingpot: onzichtbaar voor mensen, bots vullen hem in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="altcha" value={solution ? JSON.stringify(solution) : ""} />

      <label className="flex gap-3 text-sm text-ink-soft">
        <input type="checkbox" name="akkoord" required className="mt-0.5 size-4 accent-brand-600" />
        <span>
          Jullie mogen mijn gegevens gebruiken om contact met mij op te nemen over mijn vraag. Zie de{" "}
          <Link href="/privacy" className="underline">
            privacyverklaring
          </Link>
          .
        </span>
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={verify}
          disabled={check === "bezig" || check === "klaar"}
          className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-left text-sm disabled:cursor-default"
          aria-live="polite"
        >
          <span
            className={`grid size-5 shrink-0 place-items-center rounded border text-xs ${
              check === "klaar" ? "border-emerald-600 bg-emerald-600 text-white" : "border-ink-soft"
            }`}
            aria-hidden
          >
            {check === "klaar" ? "✓" : check === "bezig" ? <span className="size-2.5 animate-ping rounded-full bg-brand-500" /> : ""}
          </span>
          <span>
            <span className="block font-semibold">
              {check === "klaar" ? "Je bent geen robot" : check === "bezig" ? "Even controleren…" : check === "fout" ? "Controle mislukt, probeer opnieuw" : "Ik ben geen robot"}
            </span>
            <span className="block text-xs text-ink-soft">Spamcontrole zonder cookies of tracking</span>
          </span>
        </button>
        <SubmitButton disabled={check !== "klaar"}>Verstuur bericht</SubmitButton>
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
    </form>
  );
}
