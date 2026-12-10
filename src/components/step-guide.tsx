"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { phaseGuidance, stepGuidance } from "@/lib/guidance";
import type { StepKey } from "@/lib/steps";
import { ArrowRight } from "./ui";

export type RouteStep = {
  key: StepKey;
  href: string;
  title: string;
  phase: string;
  phaseKey: "analyse" | "verdieping" | "plan";
  minutes: number;
  state?: "afgerond" | "bezig";
  locked?: boolean;
};

/**
 * Om elke stap in het portaal heen: bovenaan waar je bent in de route en uitleg over de stap,
 * onderaan wat het resultaat betekent en de weg naar de vorige en volgende stap.
 */
export function StepFrame({ route, coachName, children }: { route: RouteStep[]; coachName?: string; children: ReactNode }) {
  const path = usePathname();
  const i = route.findIndex((s) => s.href === path);
  if (i < 0) return <>{children}</>;
  const step = route[i];
  return (
    <>
      <RouteBar route={route} current={i} />
      <StepGuide key={step.key} step={step} />
      {children}
      <StepNav route={route} current={i} coachName={coachName} />
    </>
  );
}

function RouteBar({ route, current }: { route: RouteStep[]; current: number }) {
  const step = route[current];
  return (
    <nav aria-label="Jouw route" className="mb-5">
      <p className="mb-2 text-xs font-semibold text-ink-soft">
        <span className="text-brand-700">Stap {current + 1} van {route.length}</span> · Fase {step.phase} · ca. {step.minutes} minuten
      </p>
      <ol className="flex gap-1">
        {route.map((s, j) => (
          <li key={s.key} className="flex-1">
            <Link
              href={s.href}
              title={`Stap ${j + 1}: ${s.title}${s.state === "afgerond" ? " (afgerond)" : ""}`}
              aria-current={j === current ? "step" : undefined}
              className={`block h-1.5 rounded-full transition hover:opacity-70 ${
                j === current ? "bg-brand-600" : s.state === "afgerond" ? "bg-emerald-500" : s.state === "bezig" ? "bg-sun-400" : "bg-line"
              } ${j > 0 && route[j - 1].phaseKey !== s.phaseKey ? "ml-2" : ""}`}
            >
              <span className="sr-only">{s.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function StepGuide({ step }: { step: RouteStep }) {
  const g = stepGuidance[step.key];
  return (
    <details open={!step.state} className="group mb-8 rounded-3xl border border-brand-100 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-6 py-4 hover:bg-brand-50/50 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700" aria-hidden>
            i
          </span>
          <span>
            <span className="block font-bold">Waarom deze stap, en hoe pak je het aan?</span>
            <span className="block text-sm text-ink-soft group-open:hidden">Uitleg, aanpak en een tip van de coaches</span>
          </span>
        </span>
        <span className="text-sm font-semibold text-brand-700">
          <span className="group-open:hidden">Lees meer</span>
          <span className="hidden group-open:inline">Inklappen</span>
        </span>
      </summary>
      <div className="grid gap-6 border-t border-line px-6 py-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-ink">{g.waarom}</p>
          <h3 className="mt-5 text-sm font-semibold uppercase tracking-wider text-ink-soft">Zo pak je het aan</h3>
          <ol className="mt-2 space-y-2">
            {g.aanpak.map((a, n) => (
              <li key={a} className="flex gap-3 text-sm">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{n + 1}</span>
                <span className="pt-0.5">{a}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-paper p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-soft">Dit levert het op</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {g.oplevert.map((o) => (
                <li key={o} className="flex gap-2">
                  <span className="text-emerald-600" aria-hidden>
                    ✓
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-sun-300/30 p-5 text-sm">
            <p className="font-semibold">Tip van de coaches</p>
            <p className="mt-1">{g.tip}</p>
          </div>
        </div>
      </div>
    </details>
  );
}

function StepNav({ route, current, coachName }: { route: RouteStep[]; current: number; coachName?: string }) {
  const step = route[current];
  const prev = route[current - 1];
  const following = route[current + 1];
  // Een volgende stap in een fase die nog dicht staat, bieden we niet aan.
  const next = following && !following.locked ? following : undefined;
  const done = step.state === "afgerond";
  // De afronding van de fase tonen we bij de laatste stap van die fase.
  const lastOfPhase = !following || following.phaseKey !== step.phaseKey;
  const phaseDone = done && lastOfPhase && route.filter((s) => s.phaseKey === step.phaseKey).every((s) => s.state === "afgerond");
  const linkClass = "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold";

  return (
    <div className="mt-12 space-y-4">
      {done && (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-8">
          <p className="text-sm font-semibold text-emerald-100">{phaseDone ? `Fase ${step.phase} afgerond` : "Stap afgerond"}</p>
          <h2 className="mt-1 text-2xl font-bold">Goed gedaan.</h2>
          <p className="mt-2 max-w-2xl text-emerald-50">{stepGuidance[step.key].klaar}</p>
          {phaseDone && <p className="mt-2 max-w-2xl text-emerald-50">{phaseGuidance[step.phaseKey].klaar}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {next ? (
              <Link href={next.href} className={`${linkClass} bg-white text-emerald-900 hover:bg-emerald-50`}>
                Volgende stap: {next.title} <ArrowRight />
              </Link>
            ) : (
              <>
                {following && (
                  <p className="w-full text-emerald-50">
                    De volgende fase, {following.phase}, zet je coach voor je open nadat jullie deze fase hebben besproken.
                  </p>
                )}
              <Link href="/mijn-profiel" className={`${linkClass} bg-white text-emerald-900 hover:bg-emerald-50`}>
                Bekijk je profielpagina <ArrowRight />
              </Link>
              </>
            )}
            <Link href="/portal" className={`${linkClass} text-white ring-1 ring-white/40 hover:bg-white/10`}>
              Naar je overzicht
            </Link>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        {prev ? (
          <Link href={prev.href} className="text-sm font-semibold text-ink-soft hover:text-ink">
            ← Vorige: {prev.title}
          </Link>
        ) : (
          <Link href="/portal" className="text-sm font-semibold text-ink-soft hover:text-ink">
            ← Overzicht
          </Link>
        )}
        <p className="text-sm text-ink-soft">
          Vastgelopen?{" "}
          {coachName && (
            <>
              <Link href="/portal/digitale-coach" className="font-semibold text-brand-700 hover:underline">
                Vraag het {coachName}
              </Link>{" "}
              of{" "}
            </>
          )}
          <Link href="/portal/coach" className="font-semibold text-brand-700 hover:underline">
            {coachName ? "je coach" : "Vraag het je coach"}
          </Link>
          .
        </p>
        {next && !done && (
          <Link href={next.href} className="text-sm font-semibold text-ink-soft hover:text-ink">
            Volgende: {next.title} →
          </Link>
        )}
      </div>
    </div>
  );
}
