import type { Metadata } from "next";
import { ProtectedContact } from "@/components/protected-contact";
import { teamHasPhone } from "@/lib/contacts";
import { CtaBand } from "@/components/cta";
import { Photo } from "@/components/photo";
import { Container, PageHero } from "@/components/ui";
import { team } from "@/lib/team";

export const metadata: Metadata = {
  title: "Kernteam",
  description: "Maak kennis met het kernteam van Energiek Ondernemen: ervaren ondernemers die andere ondernemers weer op de rit helpen.",
};

export default function KernteamPage() {
  return (
    <>
      <PageHero
        eyebrow="Kernteam"
        title="Ondernemers die weten wat er op je af komt"
        intro="Al onze coaches zijn zelf ondernemer. Ze hebben de pieken en dalen van het ondernemerschap van dichtbij meegemaakt."
      />
      <section className="py-16 sm:py-24">
        <Container>
          <nav aria-label="Teamleden" className="mb-14 flex flex-wrap gap-2">
            {team.map((m) => (
              <a key={m.slug} href={`#${m.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand-200 hover:text-brand-700">
                {m.name}
              </a>
            ))}
          </nav>
          <div className="space-y-20">
            {team.map((m, i) => (
              <article
                key={m.slug}
                id={m.slug}
                className={`grid scroll-mt-28 gap-8 md:gap-12 ${i % 2 ? "md:grid-cols-[1fr_18rem]" : "md:grid-cols-[18rem_1fr]"}`}
              >
                <div className={`max-w-xs md:max-w-none ${i % 2 ? "md:order-2" : ""}`}>
                  <Photo src={m.photo} alt={`Portret van ${m.name}`} width={600} height={600} sizes="(min-width: 768px) 18rem, 100vw" className="w-full rounded-3xl" priority={i === 0} />
                </div>
                <div className={i % 2 ? "md:order-1" : ""}>
                  <h2 className="text-3xl font-bold">{m.name}</h2>
                  <p className="mt-1 font-semibold text-brand-700">{m.role}</p>
                  <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink-soft">
                    {m.bio.map((p) => (
                      <p key={p.slice(0, 24)}>{p}</p>
                    ))}
                  </div>
                  {(teamHasPhone(m.slug) || m.linkedin) && (
                    <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
                      {teamHasPhone(m.slug) && (
                        <ProtectedContact
                          id={`team:${m.slug}`}
                          kind="phone"
                          label={`Bel ${m.name.split(" ")[0]}`}
                          prefix="Bel "
                          className="rounded-full bg-brand-600 px-4 py-2 text-white hover:bg-brand-700"
                        />
                      )}
                      {m.linkedin && (
                        <a href={m.linkedin} rel="noopener noreferrer" target="_blank" className="rounded-full border border-line bg-white px-4 py-2 hover:border-brand-200 hover:text-brand-700">
                          LinkedIn
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
