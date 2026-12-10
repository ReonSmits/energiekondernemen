"use client";

import { useState } from "react";

/** Schuifregelaar 0 tot 10 met zichtbare waarde. Werkt in een gewoon formulier (FormData). */
export function RangeField({ name, label, defaultValue, tone }: { name: string; label: string; defaultValue: number; tone: string }) {
  const [v, setV] = useState(defaultValue);
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-semibold text-ink-soft">
        {label}
        <span className={`font-display text-sm ${tone}`}>{v.toFixed(1).replace(".0", "")}</span>
      </span>
      <input
        type="range"
        name={name}
        min={0}
        max={10}
        step={0.5}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="mt-1 w-full accent-brand-600"
      />
    </label>
  );
}
