import type { Metadata } from "next";
import { PrintButton } from "@/components/print-button";
import { ReportView } from "@/components/report-view";
import { requireUser } from "@/lib/auth";
import { getActions, getReport } from "@/lib/data";
import { adoptAdviceAction } from "../actions";

export const metadata: Metadata = { title: "Mijn profiel en advies" };

export default async function RapportPage() {
  const user = await requireUser();
  const [{ input, report }, actions] = await Promise.all([getReport(user.id, user.name), getActions(user.id)]);
  const adopted = new Set(actions.map((a) => a.key).filter((k): k is string => !!k));
  return (
    <>
      <div className="mb-4 flex justify-end print:hidden">
        <PrintButton />
      </div>
      <ReportView input={input} report={report} adopted={adopted} onAdopt={adoptAdviceAction} />
    </>
  );
}
