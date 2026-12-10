import type { Metadata } from "next";
import Link from "next/link";
import { ThemeScores } from "@/components/charts";
import { Notice, PageTitle } from "@/components/portal-ui";
import { Questionnaire } from "@/components/questionnaire";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { interleave, scoreScales, type Answers } from "@/lib/instruments/likert";
import { quickscanItems, type QsTheme } from "@/lib/instruments/quickscan";
import { saveQuestionnaire } from "../actions";

export const metadata: Metadata = { title: "QuickScan" };

async function save(answers: Answers, finish: boolean) {
  "use server";
  return saveQuestionnaire("quickscan", answers, finish);
}

export default async function QuickscanPage({ searchParams }: PageProps<"/portal/quickscan">) {
  const user = await requireStep("quickscan");
  const sp = await searchParams;
  const a = await getAssessment<{ answers: Answers }>(user.id, "quickscan");
  const answers = a?.data.answers ?? {};

  if (a?.status === "afgerond" && !sp.bewerken) {
    const scores = scoreScales(quickscanItems, answers) as Record<QsTheme, number>;
    return (
      <>
        <PageTitle eyebrow="Stap 3 · Afgerond" title="Je QuickScan" intro="Zo ervaar je de afgelopen drie maanden op vier belangrijke thema's.">
          <Link href="/portal/quickscan?bewerken=1" className="text-sm font-semibold text-brand-700">
            Opnieuw invullen
          </Link>
        </PageTitle>
        <ThemeScores scores={scores} />
        <p className="mt-6 text-sm text-ink-soft">
          De QuickScan is een momentopname en geen medische of psychologische diagnose. Bespreek de uitkomsten met je coach.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/portal/rapport" className="rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white">
            Bekijk je advies
          </Link>
          <Link href="/portal/kernwaarden" className="rounded-full border border-line px-5 py-3 text-sm font-semibold">
            Volgende stap: Kernwaarden
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle
        eyebrow="Stap 3"
        title="QuickScan: hoe gaat het nu?"
        intro="24 stellingen over balans, financiën, energie en grip. Denk aan de afgelopen drie maanden."
      />
      <div className="mb-6">
        <Notice>Wees eerlijk tegen jezelf. Hoe beter het beeld, hoe gerichter het advies.</Notice>
      </div>
      <Questionnaire items={interleave(quickscanItems)} initial={answers} onSave={save} doneHref="/portal/quickscan" finishLabel="Bekijk uitslag" />
    </>
  );
}
