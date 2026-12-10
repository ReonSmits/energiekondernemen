import Link from "next/link";
import { nav, services, site } from "@/lib/site";
import { Logo } from "./logo";
import { Container } from "./ui";

export function Footer() {
  const { contact } = site;
  return (
    <footer className="bg-ink text-brand-100">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200/80">{site.tagline}</p>
        </div>
        <FooterCol title="Diensten">
          {services.slice(0, 5).map((s) => (
            <FooterLink key={s.slug} href={`/diensten#${s.slug}`}>
              {s.title}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="Navigatie">
          {nav.map((n) => (
            <FooterLink key={n.href} href={n.href}>
              {n.label}
            </FooterLink>
          ))}
          <FooterLink href="/app">Mijn omgeving</FooterLink>
        </FooterCol>
        <FooterCol title="Contact">
          <li>
            <a href={`mailto:${contact.email}`} className="hover:text-white">
              {contact.email}
            </a>
          </li>
          {contact.phone && (
            <li>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-white">
                {contact.phone}
              </a>
            </li>
          )}
          {contact.address && <li>{contact.address}</li>}
          {contact.kvk && <li>KvK {contact.kvk}</li>}
        </FooterCol>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-brand-200/60 sm:flex-row sm:justify-between">
          <p>© {site.name}</p>
          <p>{site.domain}</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="hover:text-white">
        {children}
      </Link>
    </li>
  );
}
