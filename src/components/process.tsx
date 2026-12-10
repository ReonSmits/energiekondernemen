import { steps } from "@/lib/site";
import { Container, Eyebrow } from "./ui";

export function Process() {
  return (
    <section className="bg-brand-900 py-20 text-white sm:py-28">
      <Container>
        <Eyebrow className="text-sun-300">Zo gaan we samen aan de slag</Eyebrow>
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Een beproefde aanpak, met jou als ondernemer centraal</h2>
        <ol className="mt-14 grid gap-8 md:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="font-display text-5xl font-extrabold text-brand-500">0{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-brand-100/85">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
