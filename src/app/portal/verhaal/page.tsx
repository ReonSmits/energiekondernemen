import type { Metadata } from "next";
import Link from "next/link";
import { inputClass, SubmitButton } from "@/components/forms";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { getAssessment } from "@/lib/data";
import { emptyVerhaal, verhaalVelden, type VerhaalData } from "@/lib/instruments/verdieping";
import { draftVerhaalAction } from "../digitale-coach/actions";
import { saveVerhaal } from "../verdieping-actions";

export const metadata: Metadata = { title: "Mijn verhaal" };

export default async function VerhaalPage({ searchParams }: PageProps<"/portal/verhaal">) {
  const user = await requireUser();
  const sp = await searchParams;
  const saved = await getAssessment<VerhaalData>(user.id, "verhaal");
  const data = { ...emptyVerhaal, ...saved?.data };
  const { naam } = await getCoachConfig();
  const canDraft = aiEnabled(user) && !!user.aiConsentAt;

  return (
    <>
      <PageTitle
        eyebrow="Plan"
        title="Mijn verhaal"
        intro="De woorden bovenaan je persoonlijke profielpagina. Schrijf in de ik-vorm, kort en krachtig: wat je kiest en doet."
      >
        <Link href="/mijn-profiel" className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand-400">
          Bekijk mijn profielpagina
        </Link>
      </PageTitle>
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je verhaal is opgeslagen.</Notice>
        </div>
      )}
      {sp.concept === "1" && (
        <div className="mb-6">
          <Notice tone="success">{naam} heeft de lege velden ingevuld. Lees het rustig door en maak het helemaal van jezelf. Vergeet niet op te slaan.</Notice>
        </div>
      )}
      {sp.concept === "mislukt" && (
        <div className="mb-6">
          <Notice tone="warn">Het concept kon niet worden gemaakt. Probeer het later opnieuw.</Notice>
        </div>
      )}
      {aiEnabled(user) && (
        <Card className="mb-6 !p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-soft">
              <strong className="text-ink">Hulp nodig bij het schrijven?</strong> {naam} maakt een eerste versie op basis van je analyse. Velden die je al hebt opgeslagen blijven staan.
            </p>
            {canDraft ? (
              <form action={draftVerhaalAction}>
                <SubmitButton className="whitespace-nowrap !bg-ink hover:!bg-black">Schrijf een concept</SubmitButton>
              </form>
            ) : (
              <Link href="/portal/digitale-coach" className="whitespace-nowrap text-sm font-semibold text-brand-700 underline">
                Zet de digitale coach aan
              </Link>
            )}
          </div>
        </Card>
      )}
      <form action={saveVerhaal}>
        <Card>
          <div className="grid gap-5 sm:grid-cols-2">
            {verhaalVelden.map((v) => (
              <label key={v.key} className={`block ${v.rows ? "sm:col-span-2" : ""}`}>
                <span className="mb-1.5 block text-sm font-semibold">{v.label}</span>
                {v.rows ? (
                  <textarea name={v.key} defaultValue={data[v.key]} maxLength={v.max} rows={v.rows + 1} className={inputClass} />
                ) : (
                  <input name={v.key} defaultValue={data[v.key]} maxLength={v.max} className={inputClass} />
                )}
                <span className="mt-1 block text-sm text-ink-soft">{v.hint}</span>
              </label>
            ))}
          </div>
        </Card>
        <div className="mt-5 flex justify-end">
          <SubmitButton>Verhaal opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
