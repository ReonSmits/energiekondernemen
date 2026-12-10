import { steps } from "@/lib/site";
import { Container, Eyebrow } from "./ui";

export function Process() {
  return (
    <section className="bg-brand-900 py-20 text-white sm:py-28">
      <Container>
        <Eyebrow className="text-volt-300">Werkwijze</Eyebrow>
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">In vier stappen van inzicht naar resultaat</h2>
        <ol className="mt-14 grid gap-8 md:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="font-display text-5xl font-extrabold text-brand-600">0{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-brand-100/90">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
