import Link from "next/link";
import { ProtectedContact } from "@/components/protected-contact";
import type { ReactNode } from "react";
import { nav, site, themes } from "@/lib/site";
import { Logo } from "./logo";
import { Container } from "./ui";

export function Footer() {
  return (
    <footer className="bg-ink text-brand-100">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-100/70">{site.description}</p>
        </div>
        <FooterCol title="Thema's">
          {themes.map((t) => (
            <FooterLink key={t.slug} href={`/themas#${t.slug}`}>
              {t.title}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="Navigatie">
          {nav.map((n) => (
            <FooterLink key={n.href} href={n.href}>
              {n.label}
            </FooterLink>
          ))}
          <li>
            <a href={site.portalUrl} className="hover:text-white">
              Inloggen
            </a>
          </li>
        </FooterCol>
        <FooterCol title="Contact">
          <li>
            <ProtectedContact id="telefoon" kind="phone" label="Toon telefoonnummer" className="text-left hover:text-white" />
          </li>
          <li>
            <ProtectedContact id="email" kind="email" label="Toon e-mailadres" className="text-left hover:text-white" />
          </li>
          <li>
            <a href="/contact" className="hover:text-white">
              Contactformulier
            </a>
          </li>
        </FooterCol>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-brand-100/50 sm:flex-row sm:justify-between">
          <p>
            © {site.name}
            {site.legal.kvk && ` · KvK ${site.legal.kvk}`}
          </p>
          <p className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacyverklaring
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookies
            </Link>
            <span>{site.domain}</span>
          </p>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="hover:text-white">
        {children}
      </Link>
    </li>
  );
}
