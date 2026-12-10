import { site } from "@/lib/site";
import { ArrowRight, Button, Container } from "./ui";

export function CtaBand() {
  return (
    <section className="py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-8 py-14 text-white sm:px-14">
          <div aria-hidden className="absolute -bottom-24 -right-16 size-80 rounded-full bg-volt-400/25 blur-3xl" />
          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold sm:text-4xl">Benieuwd wat u kunt besparen?</h2>
              <p className="mt-3 text-lg text-brand-100">
                Plan een vrijblijvend kennismakingsgesprek. Binnen 30 minuten weet u waar de grootste kansen liggen.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/contact">
                Plan een gesprek <ArrowRight />
              </Button>
              <Button href={`mailto:${site.contact.email}`} variant="ghost" className="text-white">
                Mail ons
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
