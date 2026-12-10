import type { Metadata } from "next";
import Link from "next/link";
import { StyleBars, StyleRadar } from "@/components/charts";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { Questionnaire } from "@/components/questionnaire";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { interleave, scoreScales, type Answers } from "@/lib/instruments/likert";
import { profielItems, profielResult, styles } from "@/lib/instruments/profiel";
import { saveQuestionnaire } from "../actions";

export const metadata: Metadata = { title: "Ondernemersstijl" };

async function save(answers: Answers, finish: boolean) {
  "use server";
  return saveQuestionnaire("profiel", answers, finish);
}

export default async function ProfielPage({ searchParams }: PageProps<"/portal/profiel">) {
  const user = await requireStep("profiel");
  const sp = await searchParams;
  const a = await getAssessment<{ answers: Answers }>(user.id, "profiel");
  const answers = a?.data.answers ?? {};
  const done = a?.status === "afgerond" && !sp.bewerken;

  if (done) {
    const r = profielResult(scoreScales(profielItems, answers));
    const d = styles[r.dominant];
    return (
      <>
        <PageTitle eyebrow="Stap 2 · Afgerond" title={`Je bent vooral een ${d.name}`} intro={d.tagline}>
          <Link href="/portal/profiel?bewerken=1" className="text-sm font-semibold text-brand-700">
            Antwoorden aanpassen
          </Link>
        </PageTitle>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <StyleRadar self={r.scores} />
          </Card>
          <Card>
            <StyleBars self={r.scores} />
            <p className="mt-6 text-sm text-ink-soft">
              Iedereen heeft alle vier de stijlen in zich. Je dominante stijl bepaalt vooral hoe je denkt, beslist en met anderen
              omgaat. Je tweede stijl is <strong>{styles[r.secondary].name}</strong>.
            </p>
          </Card>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/portal/rapport" className="rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white">
            Bekijk je volledige profiel
          </Link>
          <Link href="/portal/quickscan" className="rounded-full border border-line px-5 py-3 text-sm font-semibold">
            Volgende stap: QuickScan
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle
        eyebrow="Stap 2"
        title="Wat voor ondernemer ben jij?"
        intro="32 stellingen, ongeveer 8 minuten. Er zijn geen goede of foute antwoorden: kies wat het beste bij je past, niet wat je zou willen."
      />
      <div className="mb-6">
        <Notice>Je antwoorden worden per pagina bewaard. Je kunt dus stoppen en later verdergaan.</Notice>
      </div>
      <Questionnaire items={interleave(profielItems)} initial={answers} onSave={save} doneHref="/portal/profiel" finishLabel="Bekijk mijn stijl" />
    </>
  );
}
