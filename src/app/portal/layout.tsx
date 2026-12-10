import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { PortalNav, type NavItem } from "@/components/portal-nav";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { DemoAccountStrip } from "@/components/demo-strip";
import { isDemo, isDemoUser } from "@/lib/demo";
import { openPhaseKeys, phases, stepStates } from "@/lib/steps";
import { StepFrame, type RouteStep } from "@/components/step-guide";
import { logout } from "./actions";
import { SchrijfhulpProvider } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: { default: "Mijn omgeving", template: "%s | Mijn omgeving" }, robots: { index: false } };

export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const user = await requireUser();
  const progress = await getProgress(user.id);
  const { state } = stepStates(progress);
  const { naam: coachName } = await getCoachConfig();
  const open = openPhaseKeys(user);
  let n = 0;
  const groups = phases.map((p) => ({
    title: p.title,
    items: p.steps.map((st): NavItem => ({ href: st.href, label: st.title, step: ++n, done: state(st.key) === "afgerond", locked: !open.includes(p.key) })),
  }));

  const route: RouteStep[] = phases.flatMap((p) =>
    p.steps.map((st) => ({ key: st.key, href: st.href, title: st.title, phase: p.title, phaseKey: p.key, minutes: st.minutes, state: state(st.key), locked: !open.includes(p.key) })),
  );

  const results: NavItem[] = [
    { href: "/mijn-profiel", label: "Mijn profielpagina" },
    { href: "/portal/delen", label: "Profiel delen" },
    { href: "/portal/rapport", label: "Advies en rapport" },
    { href: "/portal/acties", label: "Mijn actieplan" },
    ...(aiEnabled(user) ? [{ href: "/portal/digitale-coach", label: coachName }] : []),
    { href: "/portal/coach", label: "Mijn coach" },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:flex-row">
      <aside className="border-b border-line bg-paper lg:sticky lg:top-0 lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:px-6 lg:py-6">
          <Link href="/portal" aria-label="Naar je overzicht">
            <Logo />
          </Link>
          {user.role !== "ondernemer" && (
            <Link href="/coach" className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white lg:hidden">
              Coach
            </Link>
          )}
        </div>
        <div className="px-3 pb-3 lg:hidden">
          <PortalNav items={[{ href: "/portal", label: "Overzicht" }, ...results, ...groups.flatMap((g) => g.items)]} />
        </div>
        <div className="hidden space-y-6 px-4 pb-4 lg:block">
          <PortalNav items={[{ href: "/portal", label: "Overzicht" }]} />
          {groups.map((g) => (
            <div key={g.title}>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-ink-soft">{g.title}</p>
              <PortalNav items={g.items} />
            </div>
          ))}
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-ink-soft">Resultaat</p>
            <PortalNav items={results} />
          </div>
          <div className="border-t border-line pt-4">
            <PortalNav items={[{ href: "/portal/privacy", label: "Privacy en gegevens" }]} />
            {user.role !== "ondernemer" && <PortalNav items={[{ href: "/coach", label: "Coachomgeving" }]} />}
            <form action={logout} className="mt-1">
              <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-soft hover:bg-white/60 hover:text-ink">
                Uitloggen
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main id="inhoud" className="min-w-0 flex-1">
        {isDemoUser(user) && !isDemo() && <DemoAccountStrip />}
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">
          <SchrijfhulpProvider status={aiEnabled(user) ? (user.aiConsentAt ? "aan" : "toestemming") : "uit"} naam={coachName}>
            <StepFrame route={route} coachName={aiEnabled(user) ? coachName : undefined}>
              {children}
            </StepFrame>
          </SchrijfhulpProvider>
        </div>
        <div className="border-t border-line px-5 py-6 text-sm lg:hidden">
          <Link href="/portal/privacy" className="mr-4 text-ink-soft">
            Privacy
          </Link>
          <form action={logout} className="inline">
            <button className="text-ink-soft">Uitloggen</button>
          </form>
        </div>
      </main>
    </div>
  );
}

