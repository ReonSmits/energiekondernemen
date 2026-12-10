import type { Metadata } from "next";
import { Field, SubmitButton, InfoTip } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { ikigaiVoorbeeld } from "@/lib/guidance";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import type { KernwaardenData } from "@/lib/instruments/kernwaarden";
import { emptyIkigai, ikigaiDelen, type IkigaiData } from "@/lib/instruments/verdieping";
import { saveIkigai } from "../verdieping-actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Leiderschap-ikigai" };

export default async function IkigaiPage({ searchParams }: PageProps<"/portal/ikigai">) {
  const user = await requireStep("ikigai");
  const sp = await searchParams;
  const [saved, kw] = await Promise.all([
    getAssessment<IkigaiData>(user.id, "ikigai"),
    getAssessment<KernwaardenData>(user.id, "kernwaarden"),
  ]);
  const data = { ...emptyIkigai, ...saved?.data, delen: { ...emptyIkigai.delen, ...saved?.data.delen } };
  const groups = [
    { title: "De vier cirkels", items: ikigaiDelen.filter((d) => d.type === "cirkel") },
    { title: "Waar de cirkels elkaar raken", items: ikigaiDelen.filter((d) => d.type === "overlap") },
  ];

  return (
    <>
      <PageTitle
        eyebrow="Verdieping"
        title="Leiderschap-ikigai"
        intro="Waar komen je waarden, talenten, energie en bijdrage samen? Schrijf per onderdeel een korte tekst en twee of drie steekwoorden. In het midden staat jouw impact als ondernemer."
      />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je ikigai is opgeslagen.</Notice>
        </div>
      )}
      {kw?.data.core.length ? (
        <div className="mb-6">
          <Notice>
            <strong>Tip:</strong> gebruik je kernwaarden ({kw.data.core.join(", ")}) bij de cirkel Waarden.
          </Notice>
        </div>
      ) : null}
      <form action={saveIkigai} className="space-y-8">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-4 text-xl font-bold">{g.title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {g.items.map((d) => (
                <Card key={d.key} className="!p-5">
                  <p className="flex items-center justify-between gap-2 font-bold">
                    {d.label}
                    <InfoTip label={d.label}>{ikigaiVoorbeeld[d.key]}</InfoTip>
                  </p>
                  <p className="mb-3 text-sm text-ink-soft">{d.vraag}</p>
                  <textarea name={`${d.key}.tekst`} defaultValue={data.delen[d.key].tekst} className={`${inputClass} min-h-20`} aria-label={`${d.label}, tekst`} />
                  <input name={`${d.key}.woorden`} defaultValue={data.delen[d.key].woorden} placeholder="Steekwoorden, gescheiden door komma's" className={`${inputClass} mt-2`} aria-label={`${d.label}, steekwoorden`} />
                  <Schrijfhulp veld="ikigai.deel" target={`${d.key}.tekst`} onderwerp={`${d.label}. ${d.vraag}`} onderwerpVeld={`${d.key}.woorden`} />
                </Card>
              ))}
            </div>
          </section>
        ))}
        <Card>
          <h2 className="mb-4 text-xl font-bold">De kern</h2>
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <Field
              label="In het midden"
              hint="Maximaal twee woorden."
              info="Het woord dat alles samenvat. Kijk naar de woorden die in meerdere cirkels terugkomen. Bijvoorbeeld: ‘ruimte maken’ of ‘bouwen’."
            >
              <input name="kern" defaultValue={data.kern} maxLength={40} className={inputClass} />
            </Field>
            <Field
              label="Mijn leiderschapsimpact"
              hint="Welke impact wil jij hebben als ondernemer? Eén of twee zinnen."
              info="Bijvoorbeeld: ‘Ik help mensen in mijn team groeien, zodat ze trots zijn op hun vak en het bedrijf ook zonder mij draait.’"
              hulp={<Schrijfhulp veld="ikigai.impact" target="impact" />}
            >
              <textarea name="impact" defaultValue={data.impact} className={`${inputClass} min-h-20`} />
            </Field>
          </div>
        </Card>
        <div className="flex justify-end">
          <SubmitButton>Ikigai opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
