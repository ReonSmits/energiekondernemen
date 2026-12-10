"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveKernwaarden } from "@/app/portal/actions";
import { dimensions, MAX_CORE, MIN_CORE, values, type KernwaardenData } from "@/lib/instruments/kernwaarden";
import { inputClass } from "./forms";
import { Schrijfhulp } from "./schrijfhulp";

const MIN_SELECT = 8;
const MAX_SELECT = 20;
const stepTitles = ["Kies wat je aanspreekt", "Kies je kernwaarden", "Wat betekenen ze voor jou?", "Jouw persoonlijke kompas"];

export function KernwaardenWizard({ initial }: { initial: KernwaardenData }) {
  const router = useRouter();
  const [data, setData] = useState<KernwaardenData>(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const step = data.step;

  const toggle = (list: "selected" | "core", name: string, max: number) =>
    setData((d) => {
      const has = d[list].includes(name);
      if (!has && d[list].length >= max) return d;
      const next = has ? d[list].filter((v) => v !== name) : [...d[list], name];
      return list === "selected" ? { ...d, selected: next, core: d.core.filter((c) => next.includes(c)) } : { ...d, core: next };
    });

  const setMeaning = (v: string, field: "betekenis" | "gedrag", text: string) =>
    setData((d) => ({ ...d, meanings: { ...d.meanings, [v]: { ...(d.meanings[v] ?? { betekenis: "", gedrag: "" }), [field]: text } } }));

  function persist(next: KernwaardenData, finish = false) {
    setError(null);
    start(async () => {
      try {
        await saveKernwaarden(next, finish);
        setData(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (finish) router.refresh();
      } catch {
        setError("Opslaan is niet gelukt. Probeer het opnieuw.");
      }
    });
  }

  const canNext =
    (step === 1 && data.selected.length >= MIN_SELECT) ||
    (step === 2 && data.core.length >= MIN_CORE) ||
    (step === 3 && data.core.every((v) => (data.meanings[v]?.betekenis ?? "").trim().length > 0)) ||
    (step === 4 && data.kompas.trim().length > 40);

  function draftKompas() {
    const lines = data.core.map((v) => {
      const m = data.meanings[v];
      return `${v}: ${(m?.gedrag || m?.betekenis || "").trim()}`;
    });
    setData((d) => ({ ...d, kompas: `Ik laat me leiden door ${d.core.join(", ").toLowerCase()}.\n\n${lines.join("\n\n")}` }));
  }

  return (
    <div>
      <ol className="mb-8 grid grid-cols-4 gap-2">
        {stepTitles.map((t, i) => (
          <li key={t}>
            <div className={`h-1.5 rounded-full ${i + 1 <= step ? "bg-brand-600" : "bg-line"}`} />
            <p className={`mt-2 hidden text-xs sm:block ${i + 1 === step ? "font-semibold text-ink" : "text-ink-soft"}`}>{t}</p>
          </li>
        ))}
      </ol>

      {step === 1 && (
        <section>
          <h2 className="text-2xl font-bold">Welke waarden spreken je aan?</h2>
          <p className="mt-2 text-ink-soft">
            Kies {MIN_SELECT} tot {MAX_SELECT} waarden die belangrijk voor je voelen, zakelijk en privé. Ga op je gevoel af. Gekozen:{" "}
            <strong>{data.selected.length}</strong>
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {values.map((v) => {
              const on = data.selected.includes(v.name);
              return (
                <button
                  key={v.name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle("selected", v.name, MAX_SELECT)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white hover:border-brand-300"
                  }`}
                >
                  {v.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h2 className="text-2xl font-bold">Wat is écht belangrijk?</h2>
          <p className="mt-2 text-ink-soft">
            Kies uit je selectie de {MIN_CORE} tot {MAX_CORE} waarden waar je niet zonder kunt. Vraag jezelf af: als ik deze moet
            loslaten, ben ik dan nog mezelf? Gekozen: <strong>{data.core.length}</strong>
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.selected.map((name) => {
              const on = data.core.includes(name);
              const dim = values.find((v) => v.name === name)?.dimension;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle("core", name, MAX_CORE)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    on ? "border-brand-600 bg-brand-50 ring-2 ring-brand-200" : "border-line bg-white hover:border-brand-300"
                  }`}
                >
                  <span className="font-semibold">{name}</span>
                  {dim && <span className="mt-1 block text-xs text-ink-soft">{dimensions[dim].text}</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold">Geef je kernwaarden betekenis</h2>
            <p className="mt-2 text-ink-soft">
              Dezelfde waarde betekent voor iedereen iets anders. Beschrijf in je eigen woorden wat de waarde voor jou betekent, en
              hoe je die terugziet in je dagelijks handelen.
            </p>
          </div>
          {data.core.map((v) => (
            <div key={v} className="rounded-3xl border border-line bg-white p-6">
              <h3 className="text-lg font-bold text-brand-700">{v}</h3>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-semibold">Wat betekent {v.toLowerCase()} voor jou?</span>
                <textarea
                  value={data.meanings[v]?.betekenis ?? ""}
                  onChange={(e) => setMeaning(v, "betekenis", e.target.value)}
                  className={`${inputClass} min-h-24`}
                />
              </label>
              <Schrijfhulp veld="kernwaarden.betekenis" value={data.meanings[v]?.betekenis ?? ""} onApply={(x) => setMeaning(v, "betekenis", x)} onderwerp={`De kernwaarde ${v}`} />
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-semibold">Hoe zie je dat terug in je dagelijks handelen?</span>
                <textarea
                  value={data.meanings[v]?.gedrag ?? ""}
                  onChange={(e) => setMeaning(v, "gedrag", e.target.value)}
                  className={`${inputClass} min-h-24`}
                />
              </label>
              <Schrijfhulp
                veld="kernwaarden.gedrag"
                value={data.meanings[v]?.gedrag ?? ""}
                onApply={(x) => setMeaning(v, "gedrag", x)}
                onderwerp={`De kernwaarde ${v}${data.meanings[v]?.betekenis ? `, die voor mij betekent: ${data.meanings[v].betekenis}` : ""}`}
              />
            </div>
          ))}
        </section>
      )}

      {step === 4 && (
        <section>
          <h2 className="text-2xl font-bold">Schrijf je persoonlijke kompas</h2>
          <p className="mt-2 text-ink-soft">
            Je kompas is je eigen grondwet: hoe wil je jouw kernwaarden laten zien in je leven en je bedrijf? Schrijf in de ik-vorm,
            concreet en in gedrag. Geen woorden maar daden.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {data.core.map((v) => (
              <span key={v} className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-800">
                {v}
              </span>
            ))}
          </div>
          {!data.kompas && (
            <button type="button" onClick={draftKompas} className="mt-4 text-sm font-semibold text-brand-700 underline">
              Maak een eerste opzet op basis van mijn beschrijvingen
            </button>
          )}
          <textarea
            value={data.kompas}
            onChange={(e) => setData((d) => ({ ...d, kompas: e.target.value }))}
            className={`${inputClass} mt-4 min-h-80`}
            placeholder="Ik neem verantwoordelijkheid voor…"
          />
          <Schrijfhulp
            veld="kernwaarden.kompas"
            value={data.kompas}
            onApply={(x) => setData((d) => ({ ...d, kompas: x }))}
            onderwerp={`Mijn kernwaarden en wat ze voor mij betekenen. ${data.core
              .map((c) => `${c}: ${[data.meanings[c]?.betekenis, data.meanings[c]?.gedrag].filter(Boolean).join(" ")}`)
              .join(" | ")}`.slice(0, 1500)}
          />
        </section>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 flex justify-between gap-3">
        <button
          type="button"
          disabled={step === 1 || pending}
          onClick={() => persist({ ...data, step: step - 1 })}
          className="rounded-full border border-line px-5 py-3 text-sm font-semibold disabled:opacity-40"
        >
          Vorige
        </button>
        <button
          type="button"
          disabled={!canNext || pending}
          onClick={() => (step === 4 ? persist(data, true) : persist({ ...data, step: step + 1 }))}
          className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {pending ? "Bezig…" : step === 4 ? "Kompas vastleggen" : "Volgende"}
        </button>
      </div>
    </div>
  );
}
