"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { likertLabels, type Answers, type LikertItem } from "@/lib/instruments/likert";

type Props = {
  items: LikertItem[];
  initial: Answers;
  perPage?: number;
  variant?: "self" | "other";
  onSave: (answers: Answers, finish: boolean) => Promise<unknown>;
  doneHref?: string;
  finishLabel?: string;
};

export function Questionnaire({ items, initial, perPage = 8, variant = "self", onSave, doneHref, finishLabel = "Afronden" }: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(initial);
  const firstOpen = Math.max(0, items.findIndex((i) => !answers[i.id]));
  const [page, setPage] = useState(Math.floor(firstOpen / perPage));
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const pages = Math.ceil(items.length / perPage);
  const pageItems = useMemo(() => items.slice(page * perPage, (page + 1) * perPage), [items, page, perPage]);
  const answered = items.filter((i) => answers[i.id]).length;
  const pageComplete = pageItems.every((i) => answers[i.id]);
  const last = page === pages - 1;

  function go(nextPage: number, finish = false) {
    setError(null);
    start(async () => {
      try {
        await onSave(answers, finish);
        if (finish) {
          if (doneHref) router.push(doneHref);
          router.refresh();
        } else {
          setPage(nextPage);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } catch {
        setError("Opslaan is niet gelukt. Controleer je verbinding en probeer het opnieuw.");
      }
    });
  }

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 mb-6 bg-paper/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="flex justify-between text-sm text-ink-soft">
          <span>
            Pagina {page + 1} van {pages}
          </span>
          <span>
            {answered} van {items.length} beantwoord
          </span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-line">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-sun-500 to-brand-600 transition-all"
            style={{ width: `${(answered / items.length) * 100}%` }}
          />
        </div>
      </div>

      <ol className="space-y-4">
        {pageItems.map((item, i) => {
          const text = variant === "other" ? (item.other ?? item.self) : item.self;
          return (
            <li key={item.id} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <fieldset>
                <legend className="font-semibold">
                  <span className="mr-2 text-ink-soft">{page * perPage + i + 1}.</span>
                  {text}
                </legend>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {likertLabels.map((label, idx) => {
                    const value = idx + 1;
                    const checked = answers[item.id] === value;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-1 py-3 text-center text-[11px] leading-tight transition sm:text-xs ${
                          checked ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line hover:border-brand-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name={item.id}
                          value={value}
                          checked={checked}
                          onChange={() => setAnswers((a) => ({ ...a, [item.id]: value }))}
                          className="sr-only"
                        />
                        <span
                          className={`grid size-7 place-items-center rounded-full border-2 text-xs font-bold ${
                            checked ? "border-brand-600 bg-brand-600 text-white" : "border-line"
                          }`}
                        >
                          {value}
                        </span>
                        <span className="hidden sm:block">{label}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-ink-soft sm:hidden">
                  <span>{likertLabels[0]}</span>
                  <span>{likertLabels[4]}</span>
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={page === 0 || pending}
          onClick={() => go(page - 1)}
          className="rounded-full border border-line px-5 py-3 text-sm font-semibold disabled:opacity-40"
        >
          Vorige
        </button>
        {last ? (
          <button
            type="button"
            disabled={!pageComplete || pending || answered < items.length}
            onClick={() => go(page, true)}
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {pending ? "Bezig…" : finishLabel}
          </button>
        ) : (
          <button
            type="button"
            disabled={!pageComplete || pending}
            onClick={() => go(page + 1)}
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {pending ? "Bezig…" : "Volgende"}
          </button>
        )}
      </div>
    </div>
  );
}
