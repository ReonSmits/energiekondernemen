import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { DemoAccountStrip } from "@/components/demo-strip";
import { requireCoach } from "@/lib/auth";
import { isDemo, isDemoUser } from "@/lib/demo";
import { logout } from "../portal/actions";
import { SchrijfhulpProvider } from "@/components/schrijfhulp";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";

export const metadata: Metadata = { title: { default: "Coachomgeving", template: "%s | Coachomgeving" }, robots: { index: false } };

export default async function CoachLayout({ children }: LayoutProps<"/coach">) {
  const user = await requireCoach();
  const { naam } = await getCoachConfig();
  return (
    <div className="min-h-dvh bg-paper">
      {isDemoUser(user) && !isDemo() && <DemoAccountStrip />}
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/coach">
            <Logo />
          </Link>
          <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
            <Link href="/coach" className="rounded-full px-3 py-2 hover:bg-paper">
              Ondernemers
            </Link>
            {user.role === "admin" && (
              <Link href="/coach/beheer" className="rounded-full px-3 py-2 hover:bg-paper">
                Beheer
              </Link>
            )}
            <Link href="/portal" className="rounded-full px-3 py-2 hover:bg-paper">
              Mijn eigen analyse
            </Link>
            <form action={logout}>
              <button className="rounded-full px-3 py-2 text-ink-soft hover:bg-paper">Uitloggen</button>
            </form>
          </nav>
        </div>
      </header>
      <main id="inhoud" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <SchrijfhulpProvider status={aiEnabled(user) ? "aan" : "uit"} naam={naam}>
          {children}
        </SchrijfhulpProvider>
      </main>
    </div>
  );
}
