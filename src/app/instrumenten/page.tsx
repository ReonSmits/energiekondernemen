import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { Check, Container, PageHero } from "@/components/ui";
import { instruments } from "@/lib/site";

export const metadata: Metadata = {
  title: "Instrumenten",
  description: "OndernemersProfiel, 360° feedback, kernwaarden, werkdocument en Persoonlijk Ondernemers Plan.",
};

export default function InstrumentenPage() {
  return (
    <>
      <PageHero
        eyebrow="Instrumenten"
        title="Ontdek waar jouw kracht ligt"
        intro="Onderbouwde instrumenten, toegelicht door je coach en uitgewerkt in je eigen online omgeving."
      />
      <Container className="space-y-6 py-16 sm:py-24">
        {instruments.map((ins, i) => (
          <article
            key={ins.slug}
            id={ins.slug}
            className="grid scroll-mt-24 gap-8 rounded-3xl border border-line bg-white p-8 sm:p-10 lg:grid-cols-[1.3fr_1fr]"
          >
            <div>
              <p className="text-sm font-semibold text-brand-600">0{i + 1}</p>
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{ins.title}</h2>
              <p className="mt-2 text-lg font-medium text-ink">{ins.short}</p>
              <div className="mt-4 space-y-3 text-ink-soft">
                {ins.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="self-start rounded-2xl bg-paper p-6">
              <h3 className="font-bold">Wat levert het je op?</h3>
              <ul className="mt-4 space-y-3">
                {ins.benefits.map((b) => (
                  <li key={b} className="flex gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-500" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </Container>
      <CtaBand />
    </>
  );
}
