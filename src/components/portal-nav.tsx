"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; step?: number; done?: boolean; locked?: boolean };

export function PortalNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Portal" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((item) => {
        const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href);
        if (item.locked)
          return (
            <span
              key={item.href}
              title="Je coach zet deze fase voor je open"
              className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft/60"
            >
              {item.step !== undefined && (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-line/60 text-[10px]" aria-hidden="true">
                  🔒
                </span>
              )}
              {item.label}
              <span className="sr-only"> (nog niet open)</span>
            </span>
          );
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-ink-soft hover:bg-white/60 hover:text-ink"
            }`}
          >
            {item.step !== undefined && (
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                  item.done ? "bg-brand-600 text-white" : active ? "bg-brand-100 text-brand-700" : "bg-line text-ink-soft"
                }`}
              >
                {item.done ? "✓" : item.step}
              </span>
            )}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
