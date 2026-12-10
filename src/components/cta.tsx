import { ProtectedContact } from "./protected-contact";
import { ArrowRight, Button, Container } from "./ui";

export function CtaBand() {
  return (
    <section className="py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-white sm:px-14">
          <div aria-hidden className="absolute -right-16 -top-24 size-80 rounded-full bg-sun-400/30 blur-3xl" />
          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold sm:text-4xl">Trek tijdig aan de bel</h2>
              <p className="mt-3 text-lg text-brand-100">
                Blijven de signalen op oranje staan, of zit je helemaal vast? Maak vrijblijvend kennis met een van onze
                ondernemerscoaches.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/contact">
                Maak kennis <ArrowRight />
              </Button>
              <ProtectedContact
                id="telefoon"
                kind="phone"
                label="Toon ons nummer"
                prefix="Bel "
                className="inline-flex items-center justify-center gap-2 rounded-full border border-current/20 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-current/5"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
