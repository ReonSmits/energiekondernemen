import { dimensions, type Dimension } from "@/lib/instruments/kernwaarden";
import { styleKeys, styles, type StyleKey } from "@/lib/instruments/profiel";
import { qsThemeKeys, qsThemes, signal, signalLabel, type QsTheme } from "@/lib/instruments/quickscan";

export function StyleBars({ self, others }: { self: Record<StyleKey, number>; others?: Record<StyleKey, number> | null }) {
  return (
    <div className="space-y-5">
      {styleKeys.map((k) => (
        <div key={k}>
          <div className="mb-1.5 flex items-baseline justify-between text-sm">
            <span className="font-semibold">{styles[k].name}</span>
            <span className="text-ink-soft">
              {self[k]}
              {others && <span className="ml-2 text-xs">anderen: {others[k]}</span>}
            </span>
          </div>
          <div className="relative h-3 rounded-full bg-paper">
            <div className="h-3 rounded-full" style={{ width: `${self[k]}%`, background: styles[k].color }} />
            {others && (
              <span
                className="absolute -top-1 h-5 w-1.5 rounded-full bg-ink ring-2 ring-white"
                style={{ left: `calc(${others[k]}% - 3px)` }}
                title={`Anderen: ${others[k]}`}
              />
            )}
          </div>
        </div>
      ))}
      {others && (
        <p className="flex items-center gap-2 text-xs text-ink-soft">
          <span className="inline-block h-3 w-6 rounded-full bg-brand-500" /> jouw beeld
          <span className="ml-3 inline-block h-4 w-1.5 rounded-full bg-ink" /> gemiddelde van anderen
        </p>
      )}
    </div>
  );
}

/** Radar van de vier stijlen. */
export function StyleRadar({ self, others, size = 260 }: { self: Record<StyleKey, number>; others?: Record<StyleKey, number> | null; size?: number }) {
  const c = 130;
  const r = 82;
  const angle = (i: number) => (Math.PI / 2) * i - Math.PI / 2;
  const pt = (i: number, v: number) => [c + Math.cos(angle(i)) * (r * v) / 100, c + Math.sin(angle(i)) * (r * v) / 100];
  const poly = (vals: Record<StyleKey, number>) => styleKeys.map((k, i) => pt(i, vals[k]).join(",")).join(" ");
  const labelPos = [
    [c, 36],
    [c + r + 8, c + 4],
    [c, c + r + 20],
    [c - r - 8, c + 4],
  ];
  return (
    <svg viewBox="-30 0 320 260" width={size * 1.2} height={size} role="img" aria-label="Profiel van je ondernemersstijlen" className="mx-auto max-w-full">
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={styleKeys.map((_, i) => pt(i, v).join(",")).join(" ")} fill="none" stroke="var(--color-line)" />
      ))}
      {styleKeys.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--color-line)" />;
      })}
      {others && <polygon points={poly(others)} fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeDasharray="5 4" />}
      <polygon points={poly(self)} fill="rgba(238,114,3,0.22)" stroke="var(--color-brand-600)" strokeWidth="2.5" strokeLinejoin="round" />
      {styleKeys.map((k, i) => {
        const [x, y] = pt(i, self[k]);
        return <circle key={k} cx={x} cy={y} r="4" fill="var(--color-brand-600)" />;
      })}
      {styleKeys.map((k, i) => (
        <text
          key={k}
          x={labelPos[i][0]}
          y={labelPos[i][1]}
          textAnchor={i === 1 ? "start" : i === 3 ? "end" : "middle"}
          className="fill-ink text-[11px] font-semibold"
        >
          {styles[k].name}
        </text>
      ))}
    </svg>
  );
}

const signalColor = { groen: "#16a34a", oranje: "#f5a400", rood: "#dc4d0e" } as const;

export function ThemeScores({ scores }: { scores: Record<QsTheme, number> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {qsThemeKeys.map((t) => {
        const s = signal(scores[t]);
        return (
          <div key={t} className="rounded-2xl bg-paper p-5">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{qsThemes[t].name}</p>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ background: signalColor[s] }}>
                {signalLabel[s]}
              </span>
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className="font-display text-4xl font-extrabold" style={{ color: signalColor[s] }}>
                {scores[t]}
              </span>
              <span className="mb-1.5 text-sm text-ink-soft">van 100</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white">
              <div className="h-2 rounded-full" style={{ width: `${scores[t]}%`, background: signalColor[s] }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ValueBalance({ balance }: { balance: Record<Dimension, number> }) {
  const total = Object.values(balance).reduce((a, b) => a + b, 0) || 1;
  const order: Dimension[] = ["openheid", "zelfversterking", "behoud", "zelfoverstijging"];
  const colors = ["#f5a400", "#ee7203", "#bd3418", "#922817"];
  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full">
        {order.map((d, i) => (
          <div key={d} style={{ width: `${(balance[d] / total) * 100}%`, background: colors[i] }} />
        ))}
      </div>
      <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        {order.map((d, i) => (
          <li key={d} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: colors[i] }} />
            <span className="font-semibold">{dimensions[d].name}</span>
            <span className="text-ink-soft">({balance[d]})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
