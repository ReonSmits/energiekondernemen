// Gedeelde types en scoring voor vragenlijsten met een 5-punts Likertschaal.

export type LikertItem = {
  id: string;
  scale: string;
  /** Tekst voor zelfbeoordeling. */
  self: string;
  /** Tekst voor een ander (360° feedback); optioneel. */
  other?: string;
  /** Omgekeerd gescoord item. */
  reverse?: boolean;
};

export type Answers = Record<string, number>;

export const likertLabels = ["Helemaal oneens", "Oneens", "Neutraal", "Eens", "Helemaal eens"];

/** Gemiddelde per schaal, omgerekend naar 0–100. Ontbrekende antwoorden worden overgeslagen. */
export function scoreScales(items: LikertItem[], answers: Answers): Record<string, number> {
  const sums: Record<string, { total: number; n: number }> = {};
  for (const item of items) {
    const raw = answers[item.id];
    if (typeof raw !== "number" || raw < 1 || raw > 5) continue;
    const value = item.reverse ? 6 - raw : raw;
    sums[item.scale] ??= { total: 0, n: 0 };
    sums[item.scale].total += value;
    sums[item.scale].n += 1;
  }
  return Object.fromEntries(
    Object.entries(sums).map(([scale, { total, n }]) => [scale, Math.round(((total / n - 1) / 4) * 100)]),
  );
}

export const isComplete = (items: LikertItem[], answers: Answers) => items.every((i) => typeof answers[i.id] === "number");

/** Deterministisch geschudde volgorde, zodat schalen niet in blokken staan. */
export function interleave(items: LikertItem[]): LikertItem[] {
  const byScale = new Map<string, LikertItem[]>();
  for (const i of items) byScale.set(i.scale, [...(byScale.get(i.scale) ?? []), i]);
  const lists = [...byScale.values()];
  const out: LikertItem[] = [];
  for (let r = 0; out.length < items.length; r++) for (const l of lists) if (l[r]) out.push(l[r]);
  return out;
}
