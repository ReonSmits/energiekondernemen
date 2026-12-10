"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav, site } from "@/lib/site";
import { Logo } from "./logo";
import { Container } from "./ui";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Energiek Ondernemen, naar de homepage" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Hoofdmenu" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-brand-100 text-brand-800" : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a href={site.portalUrl} className="px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink">
            Inloggen
          </a>
          <Link
            href="/contact"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
          >
            Kennismaken
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 rounded-lg p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Menu sluiten" : "Menu openen"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {open ? (
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </Container>

      {open && (
        <nav id="mobile-menu" aria-label="Mobiel menu" className="border-t border-line bg-paper lg:hidden">
          <Container className="flex flex-col py-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-base font-medium hover:bg-brand-50"
              >
                {item.label}
              </Link>
            ))}
            <a href={site.portalUrl} className="rounded-lg px-2 py-3 text-base font-medium hover:bg-brand-50">
              Inloggen
            </a>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-sun-400 px-4 py-3 text-center font-semibold"
            >
              Kennismaken
            </Link>
          </Container>
        </nav>
      )}
    </header>
  );
}
