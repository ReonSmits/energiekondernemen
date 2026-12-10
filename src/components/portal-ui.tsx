import type { ReactNode } from "react";

export function PageTitle({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>}
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {intro && <div className="mt-3 text-lg text-ink-soft">{intro}</div>}
      </div>
      {children}
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-line bg-white p-6 sm:p-8 ${className}`}>{children}</div>;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warn" }) {
  const styles = {
    info: "bg-brand-50 text-brand-900",
    success: "bg-emerald-50 text-emerald-900",
    warn: "bg-sun-300/30 text-ink",
  }[tone];
  return <div className={`rounded-2xl px-5 py-4 text-sm ${styles}`}>{children}</div>;
}

export function ProgressRing({ value, size = 96 }: { value: number; size?: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${value}% voltooid`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="url(#pr)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform="rotate(-90 50 50)"
      />
      <defs>
        <linearGradient id="pr" x1="0" x2="1">
          <stop offset="0" stopColor="#f5a400" />
          <stop offset="1" stopColor="#dc4d0e" />
        </linearGradient>
      </defs>
      <text x="50" y="56" textAnchor="middle" className="fill-ink font-display text-[20px] font-bold">
        {value}%
      </text>
    </svg>
  );
}
