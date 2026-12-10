import type { Metadata } from "next";
import { SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import type { KernwaardenData } from "@/lib/instruments/kernwaarden";
import { emptyPlan, planSections, type PlanData } from "@/lib/instruments/plan";
import { savePlan } from "../actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Persoonlijk Ondernemers Plan" };

export default async function PlanPage({ searchParams }: PageProps<"/portal/plan">) {
  const user = await requireStep("plan");
  const sp = await searchParams;
  const [plan, kw] = await Promise.all([
    getAssessment<PlanData>(user.id, "plan"),
    getAssessment<KernwaardenData>(user.id, "kernwaarden"),
  ]);
  const data = { ...emptyPlan, ...plan?.data };

  return (
    <>
      <PageTitle
        eyebrow="Plan"
        title="Persoonlijk Ondernemers Plan"
        intro="Kort, bondig en praktisch. Van wat je motiveert naar concrete acties voor de komende drie maanden."
      />
      {sp.opgeslagen && (
        <div className="mb-6">
          <Notice tone="success">Je plan is opgeslagen. Acties uit je actieplan staan nu ook in je actielijst.</Notice>
        </div>
      )}
      {kw?.data.core.length ? (
        <div className="mb-6">
          <Notice>
            <strong>Je kernwaarden:</strong> {kw.data.core.join(", ")}. Laat je plan hierbij aansluiten.
          </Notice>
        </div>
      ) : null}
      <form action={savePlan} className="space-y-5">
        {planSections.map((s, i) => (
          <Card key={s.key}>
            <label className="block">
              <span className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{i + 1}</span>
                <span className="text-lg font-bold">{s.title}</span>
              </span>
              <span className="mt-3 block font-medium">{s.question}</span>
              <span className="mt-1 block text-sm text-ink-soft">{s.hint}</span>
              <textarea name={s.key} defaultValue={data[s.key]} className={`${inputClass} mt-4 min-h-32`} />
            </label>
            <Schrijfhulp veld="plan.sectie" target={s.key} onderwerp={`${s.title}. ${s.question}`} />
          </Card>
        ))}
        <div className="flex justify-end">
          <SubmitButton>Plan opslaan</SubmitButton>
        </div>
      </form>
    </>
  );
}
