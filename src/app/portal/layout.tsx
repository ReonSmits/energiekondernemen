import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { PortalNav, type NavItem } from "@/components/portal-nav";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { MIN_FEEDBACK } from "@/lib/advice";
import { logout } from "./actions";

export const metadata: Metadata = { title: { default: "Mijn omgeving", template: "%s | Mijn omgeving" }, robots: { index: false } };

export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const user = await requireUser();
  const { status, feedbackDone } = await getProgress(user.id);
  const done = (m: keyof typeof status) => status[m] === "afgerond";

  const analysis: NavItem[] = [
    { href: "/portal/intake", label: "Over jou", step: 1, done: done("intake") },
    { href: "/portal/profiel", label: "Ondernemersstijl", step: 2, done: done("profiel") },
    { href: "/portal/quickscan", label: "QuickScan", step: 3, done: done("quickscan") },
    { href: "/portal/kernwaarden", label: "Kernwaarden", step: 4, done: done("kernwaarden") },
    { href: "/portal/feedback", label: "360° feedback", step: 5, done: feedbackDone >= MIN_FEEDBACK },
    { href: "/portal/plan", label: "Ondernemersplan", step: 6, done: done("plan") },
  ];

  const results: NavItem[] = [
    { href: "/portal/acties", label: "Mijn actieplan" },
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
          <PortalNav items={[{ href: "/portal", label: "Overzicht" }, { href: "/portal/rapport", label: "Mijn profiel" }, ...analysis, ...results]} />
        </div>
        <div className="hidden space-y-6 px-4 pb-4 lg:block">
          <PortalNav items={[{ href: "/portal", label: "Overzicht" }]} />
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-ink-soft">Analyse</p>
            <PortalNav items={analysis} />
          </div>
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-ink-soft">Resultaat</p>
            <PortalNav items={[{ href: "/portal/rapport", label: "Mijn profiel en advies" }, ...results]} />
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
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">{children}</div>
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
