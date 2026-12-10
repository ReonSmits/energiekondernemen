import type { Metadata } from "next";
import { inputClass, SubmitButton } from "@/components/forms";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { RangeField } from "@/components/range-field";
import { requireUser } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { emptyLevenswiel, levensgebieden, type LevenswielData } from "@/lib/instruments/verdieping";
import { saveLevenswiel } from "../verdieping-actions";

export const metadata: Metadata = { title: "Levenswiel" };

export default async function LevenswielPage({ searchParams }: PageProps<"/portal/levenswiel">) {
  const user = await requireUser();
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
      <form action={saveLevenswiel} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {levensgebieden.map((g) => (
            <Card key={g.key} className="!p-5">
              <p className="mb-3 font-bold">{g.label}</p>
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
            <span className="mt-1 block text-sm text-ink-soft">Welk gebied pak je als eerste aan, en hoe?</span>
            <textarea name="volgendeStap" defaultValue={data.volgendeStap} className={`${inputClass} mt-3 min-h-24`} />
          </label>
        </Card>
        <div className="flex justify-end">
          <SubmitButton>Levenswiel opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
