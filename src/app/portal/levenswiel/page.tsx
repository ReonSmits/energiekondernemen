import type { Metadata } from "next";
import { SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { RangeField } from "@/components/range-field";
import { levensgebiedInfo } from "@/lib/guidance";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { emptyLevenswiel, levensgebieden, type LevenswielData } from "@/lib/instruments/verdieping";
import { saveLevenswiel } from "../verdieping-actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Levenswiel" };

export default async function LevenswielPage({ searchParams }: PageProps<"/portal/levenswiel">) {
  const user = await requireStep("levenswiel");
  const sp = await searchParams;
  const saved = await getAssessment<LevenswielData>(user.id, "levenswiel");
  const data = { ...emptyLevenswiel, ...saved?.data, scores: { ...emptyLevenswiel.scores, ...saved?.data.scores } };

  return (
    <>
      <PageTitle
        eyebrow="Verdieping"
        title="Levenswiel"
        intro="Hoe tevreden ben je over de belangrijke gebieden in je leven? Geef per gebied een cijfer van 0 tot 10: waar je vandaan komt, waar je nu staat en waar je naartoe wilt."
      />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je levenswiel is opgeslagen. Je ziet het terug op je persoonlijke profielpagina.</Notice>
        </div>
      )}
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-1 rounded-2xl bg-white px-5 py-3 text-sm ring-1 ring-line">
        <span className="font-semibold">Zo geef je een cijfer:</span>
        <span>0 tot 3: hier ben ik ontevreden over</span>
        <span>4 tot 6: het gaat, maar het kan beter</span>
        <span>7 tot 10: hier ben ik tevreden over</span>
      </div>
      <form action={saveLevenswiel} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {levensgebieden.map((g) => (
            <Card key={g.key} className="!p-5">
              <p className="font-bold">{g.label}</p>
              <p className="mb-3 text-sm text-ink-soft">{levensgebiedInfo[g.key]}</p>
              <div className="space-y-2">
                <RangeField name={`${g.key}.toen`} label="Toen (een jaar geleden)" defaultValue={data.scores[g.key].toen} tone="text-ink-soft" />
                <RangeField name={`${g.key}.nu`} label="Nu" defaultValue={data.scores[g.key].nu} tone="text-brand-600" />
                <RangeField name={`${g.key}.straks`} label="Straks (over een jaar)" defaultValue={data.scores[g.key].straks} tone="text-emerald-700" />
              </div>
            </Card>
          ))}
        </div>
        <Card>
          <label className="block">
            <span className="font-bold">Mijn volgende stap</span>
            <span className="mt-1 block text-sm text-ink-soft">
              Welk gebied pak je als eerste aan, en hoe? Kies het gebied met het grootste verschil tussen nu en straks, of het gebied dat
              de andere gebieden het meest beïnvloedt. Bijvoorbeeld: ‘Gezondheid: twee avonden per week sporten, de eerste afspraak staat in
              mijn agenda.’
            </span>
            <textarea name="volgendeStap" defaultValue={data.volgendeStap} className={`${inputClass} mt-3 min-h-24`} />
          </label>
          <Schrijfhulp veld="levenswiel.volgendeStap" target="volgendeStap" />
        </Card>
        <div className="flex justify-end">
          <SubmitButton>Levenswiel opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
