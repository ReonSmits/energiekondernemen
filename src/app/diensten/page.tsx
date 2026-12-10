import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { ServiceIcon } from "@/components/icons";
import { Check, Container, PageHero } from "@/components/ui";
import { services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Diensten",
  description: "Energiescan, energiebesparingsplicht, netcongestie, zonnepanelen, subsidies en monitoring voor ondernemers.",
};

export default function DienstenPage() {
  return (
    <>
      <PageHero
        eyebrow="Diensten"
        title="Van eerste inzicht tot blijvende besparing"
        intro="Kies één dienst of laat ons het hele traject begeleiden. U houdt één aanspreekpunt."
      />
      <Container className="py-16 sm:py-24">
        <nav aria-label="Diensten" className="mb-14 flex flex-wrap gap-2">
          {services.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium hover:border-brand-200 hover:bg-brand-50"
            >
              {s.title}
            </a>
          ))}
        </nav>
        <div className="space-y-6">
          {services.map((s, i) => (
            <article
              key={s.slug}
              id={s.slug}
              className="grid scroll-mt-24 gap-8 rounded-3xl border border-line bg-white p-8 sm:p-10 md:grid-cols-[auto_1fr_1fr]"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-brand-600 text-white">
                <ServiceIcon name={s.icon} className="size-7" />
              </span>
              <div>
                <p className="text-sm font-semibold text-brand-600">0{i + 1}</p>
                <h2 className="mt-1 text-2xl font-bold">{s.title}</h2>
                <p className="mt-3 text-ink-soft">{s.body}</p>
              </div>
              <ul className="space-y-3 self-center rounded-2xl bg-paper p-6">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
      <CtaBand />
    </>
  );
}
