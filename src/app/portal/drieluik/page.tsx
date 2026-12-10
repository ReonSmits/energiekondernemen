import type { Metadata } from "next";
import { SubmitButton, InfoTip } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { drieluikVoorbeeld } from "@/lib/guidance";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { drieluikKolommen, emptyDrieluik, type DrieluikData } from "@/lib/instruments/verdieping";
import { saveDrieluik } from "../verdieping-actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Drieluik" };

const soorten = [
  { key: "zakelijk", label: "Zakelijk" },
  { key: "prive", label: "Privé" },
] as const;

export default async function DrieluikPage({ searchParams }: PageProps<"/portal/drieluik">) {
  const user = await requireStep("drieluik");
  const sp = await searchParams;
  const saved = await getAssessment<DrieluikData>(user.id, "drieluik");
  const data: DrieluikData = {
    zakelijk: { ...emptyDrieluik.zakelijk, ...saved?.data.zakelijk },
    prive: { ...emptyDrieluik.prive, ...saved?.data.prive },
  };

  return (
    <>
      <PageTitle
        eyebrow="Verdieping"
        title="Drieluik"
        intro="Drie panelen: verleden, heden en toekomst. Welke beelden horen erbij en wat betekenen ze voor je? Doe het zakelijk en, als je wilt, ook privé. Je coach kan dit samen met je uitwerken op een bord met plaatjes."
      />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je drieluik is opgeslagen.</Notice>
        </div>
      )}
      <form action={saveDrieluik} className="space-y-8">
        {soorten.map((s) => (
          <section key={s.key}>
            <h2 className="mb-4 text-xl font-bold">
              {s.label}
              {s.key === "prive" && <span className="ml-2 text-sm font-normal text-ink-soft">optioneel, houd het kort en algemeen</span>}
            </h2>
            <div className="grid gap-4 lg:grid-cols-3">
              {drieluikKolommen.map((k) => (
                <Card key={k.key} className="!p-5">
                  <p className="flex items-center justify-between gap-2 font-bold">
                    {k.label}
                    <InfoTip label={k.label}>
                      <span className="block">{drieluikVoorbeeld[k.key].beelden}</span>
                      <span className="mt-2 block">{drieluikVoorbeeld[k.key].tekst}</span>
                    </InfoTip>
                  </p>
                  <p className="mb-3 text-sm text-ink-soft">{k.vraag}</p>
                  <input
                    name={`${s.key}.${k.key}.beelden`}
                    defaultValue={data[s.key][k.key].beelden}
                    placeholder="Beelden, bijvoorbeeld: berg, sleutel, zon"
                    className={inputClass}
                    aria-label={`${s.label} ${k.label}, beelden`}
                  />
                  <textarea
                    name={`${s.key}.${k.key}.tekst`}
                    defaultValue={data[s.key][k.key].tekst}
                    placeholder="Wat betekenen ze voor jou?"
                    className={`${inputClass} mt-2 min-h-28`}
                    aria-label={`${s.label} ${k.label}, betekenis`}
                  />
                  <Schrijfhulp
                    veld="drieluik.tekst"
                    target={`${s.key}.${k.key}.tekst`}
                    onderwerp={`${s.label}, ${k.label.toLowerCase()}. ${k.vraag} Beelden`}
                    onderwerpVeld={`${s.key}.${k.key}.beelden`}
                  />
                </Card>
              ))}
            </div>
          </section>
        ))}
        <div className="flex justify-end">
          <SubmitButton>Drieluik opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
