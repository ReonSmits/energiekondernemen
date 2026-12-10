import type { Metadata } from "next";
import { Field, inputClass, SubmitButton } from "@/components/forms";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { emptyDoelen, perspectieven, smarti, type DoelenData } from "@/lib/instruments/verdieping";
import { saveDoelen } from "../verdieping-actions";

export const metadata: Metadata = { title: "Doelen" };

export default async function DoelenPage({ searchParams }: PageProps<"/portal/doelen">) {
  const user = await requireUser();
  const sp = await searchParams;
  const saved = await getAssessment<DoelenData>(user.id, "doelen");
  const data = { ...emptyDoelen, ...saved?.data };

  return (
    <>
      <PageTitle
        eyebrow="Plan"
        title="Doelen met de SMARTI-piramide"
        intro="Eén doel per perspectief. Werk het uit van drie jaar naar één jaar naar dit kwartaal, toets het aan SMARTI en kies drie concrete acties. Die acties komen in je actieplan."
      />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je doelen zijn opgeslagen. De acties van dit kwartaal staan in je actieplan.</Notice>
        </div>
      )}
      <form action={saveDoelen} className="space-y-6">
        {perspectieven.map((p, n) => {
          const d = data[p.key];
          const k = (f: string) => `${p.key}.${f}`;
          return (
            <Card key={p.key}>
              <div className="mb-5 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{n + 1}</span>
                <h2 className="text-xl font-bold">{p.label}</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Mijn doel" hint="Kort en krachtig.">
                  <input name={k("titel")} defaultValue={d.titel} className={inputClass} />
                </Field>
                <Field label="Waarom dit doel">
                  <input name={k("waarom")} defaultValue={d.waarom} className={inputClass} />
                </Field>
              </div>
              <div className="mt-5 space-y-3">
                <p className="text-sm font-semibold">Planningspiramide</p>
                {[
                  ["over3jaar", "Over drie jaar", "mx-auto md:w-3/5"],
                  ["over1jaar", "Over één jaar", "mx-auto md:w-4/5"],
                  ["ditKwartaal", "Dit kwartaal", ""],
                ].map(([f, label, w]) => (
                  <label key={f} className={`block ${w}`}>
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
                    <input name={k(f)} defaultValue={d[f as "over3jaar"]} className={inputClass} />
                  </label>
                ))}
              </div>
              <details className="mt-5 rounded-2xl bg-paper p-4" open={!!d.titel && !d.smarti.s}>
                <summary className="cursor-pointer font-semibold">SMARTI-check</summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {smarti.map((s) => (
                    <Field key={s.key} label={`${s.letter}  ${s.label}`} hint={s.vraag}>
                      <input name={k(`smarti.${s.key}`)} defaultValue={d.smarti[s.key]} className={inputClass} />
                    </Field>
                  ))}
                </div>
              </details>
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold">Drie acties voor dit kwartaal</p>
                <div className="grid gap-2 md:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <input key={i} name={k(`actie.${i}`)} defaultValue={d.acties[i]} placeholder={`Actie ${i + 1}`} className={inputClass} aria-label={`${p.label}, actie ${i + 1}`} />
                  ))}
                </div>
              </div>
            </Card>
          );
        })}
        <div className="flex justify-end">
          <SubmitButton>Doelen opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
