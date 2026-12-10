import type { Metadata } from "next";
import Link from "next/link";
import { Field, SubmitButton } from "@/components/forms";
import { Schrijfhulp } from "@/components/schrijfhulp";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireStep } from "@/lib/auth";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { getAssessment } from "@/lib/data";
import { emptyVerhaal, verhaalVelden, type VerhaalData } from "@/lib/instruments/verdieping";
import { draftVerhaalAction } from "../digitale-coach/actions";
import { saveVerhaal } from "../verdieping-actions";

/** Waar elk veld op de profielpagina staat. */
const verhaalPlek: Record<string, string> = {
  kop1: "De grote kop op het voorblad van je profielpagina. Samen met regel 2 vormt hij één zin, zoals ‘bouwer en verbinder’.",
  kop2: "De tweede regel van de kop, in het geel. Vaak het woord dat het meest bij je past.",
  kernzin: "Staat direct onder de kop. Wie ben je en waar ga je voor? Bijvoorbeeld: ‘Ik maak ruimtes waar mensen graag zijn, met een team dat trots is op zijn vak.’",
  tegel: "Staat op de tegel naast je kop. Een zin die je zou ophangen, zoals ‘Eerst richting, dan snelheid’.",
  badge: "De drie woorden rond de ronde sticker. Je kernwaarden zijn een goed begin.",
  verleden: "Het eerste deel van ‘Mijn verhaal’. Je drieluik (verleden) helpt je op weg.",
  nu: "Het tweede deel van ‘Mijn verhaal’. Wat kenmerkt deze periode, zakelijk en privé?",
  toekomst: "Het derde deel van ‘Mijn verhaal’. Gebruik je doelen en het toekomstpaneel van je drieluik.",
  les: "Komt als groot citaat onderaan je profielpagina. Bijvoorbeeld: ‘Rust is ook werk.’",
};

export const metadata: Metadata = { title: "Mijn verhaal" };

export default async function VerhaalPage({ searchParams }: PageProps<"/portal/verhaal">) {
  const user = await requireStep("verhaal");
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
              <div key={v.key} className={v.rows ? "sm:col-span-2" : ""}>
                <Field label={v.label} hint={v.hint} info={verhaalPlek[v.key]} hulp={<Schrijfhulp veld={`verhaal.${v.key}`} target={v.key} />}>
                  {v.rows ? (
                    <textarea name={v.key} defaultValue={data[v.key]} maxLength={v.max} rows={v.rows + 1} className={inputClass} />
                  ) : (
                    <input name={v.key} defaultValue={data[v.key]} maxLength={v.max} className={inputClass} />
                  )}
                </Field>
              </div>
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
