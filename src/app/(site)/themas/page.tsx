import type { Metadata } from "next";
import { CtaBand } from "@/components/cta";
import { ThemeIcon } from "@/components/icons";
import { Container, PageHero } from "@/components/ui";
import { themes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thema's",
  description: "Balans tussen werk en privé, geld nodig, gezond ondernemen en meer grip en controle.",
};

export default function ThemasPage() {
  return (
    <>
      <PageHero
        eyebrow="Thema's"
        title="Herken jij jezelf hierin?"
        intro="Als ondernemer los je het liefst je eigen problemen op. Maar wat doe je als de signalen op oranje blijven staan?"
      />
      <Container className="py-16 sm:py-24">
        <nav aria-label="Thema's" className="mb-14 flex flex-wrap gap-2">
          {themes.map((t) => (
            <a
              key={t.slug}
              href={`#${t.slug}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium hover:border-brand-200 hover:bg-brand-50"
            >
              {t.title}
            </a>
          ))}
        </nav>
        <div className="space-y-8">
          {themes.map((t) => (
            <article key={t.slug} id={t.slug} className="scroll-mt-24 rounded-3xl border border-line bg-white p-8 sm:p-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
                  <ThemeIcon name={t.icon} className="size-7" />
                </span>
                <div>
                  <h2 className="text-2xl font-bold sm:text-3xl">{t.title}</h2>
                  <p className="mt-2 max-w-2xl text-lg text-ink-soft">{t.intro}</p>
                </div>
              </div>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {t.questions.map((q) => (
                  <div key={q.q} className="rounded-2xl bg-paper p-6">
                    <h3 className="font-bold">{q.q}</h3>
                    <p className="mt-2 text-ink-soft">{q.a}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
      <CtaBand />
    </>
  );
}
