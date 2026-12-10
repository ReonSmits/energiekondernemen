"use client";

import { useFormStatus } from "react-dom";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";

import { inputClass } from "./input-class";

export { inputClass };

export function Field({
  label,
  hint,
  info,
  hulp,
  children,
}: {
  label: string;
  hint?: string;
  info?: ReactNode;
  /** Bijvoorbeeld de schrijfhulp; staat onder het veld, buiten het label. */
  hulp?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <label className="block">
        <span className={`mb-1.5 block text-sm font-semibold ${info ? "pr-8" : ""}`}>{label}</span>
        {children}
        {hint && <span className="mt-1.5 block text-sm text-ink-soft">{hint}</span>}
      </label>
      {hulp}
      {info && (
        <span className="absolute -top-0.5 right-0">
          <InfoTip label={label}>{info}</InfoTip>
        </span>
      )}
    </div>
  );
}

/** Een klein i-knopje met uitleg of een voorbeeld bij een vraag. Sluit met Escape of door ernaast te klikken. */
export function InfoTip({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);
  return (
    <span ref={ref} className={`relative inline-block align-middle ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Uitleg bij ${label}`}
        onClick={() => setOpen((o) => !o)}
        className={`grid size-6 place-items-center rounded-full text-xs font-bold transition ${
          open ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
        }`}
      >
        i
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className="absolute right-0 top-8 z-20 block w-72 max-w-[80vw] rounded-2xl bg-ink p-4 text-left text-sm font-normal leading-relaxed text-white shadow-xl"
        >
          {children}
        </span>
      )}
    </span>
  );
}

export function SubmitButton({ children, className = "", disabled, ...props }: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60 ${className}`}
      {...props}
    >
      {pending ? "Bezig…" : children}
    </button>
  );
}

export function FormMessage({ state }: { state?: { ok?: string; error?: string } }) {
  if (!state?.ok && !state?.error) return null;
  return (
    <p
      role="status"
      className={`rounded-xl px-4 py-3 text-sm ${state.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
    >
      {state.error ?? state.ok}
    </p>
  );
}
