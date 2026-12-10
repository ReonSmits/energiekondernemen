import type { Metadata } from "next";
import Link from "next/link";
import { ValueBalance } from "@/components/charts";
import { Compass } from "@/components/compass";
import { KernwaardenWizard } from "@/components/kernwaarden-wizard";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { dimensionBalance, emptyKernwaarden, type KernwaardenData } from "@/lib/instruments/kernwaarden";

export const metadata: Metadata = { title: "Kernwaarden" };

export default async function KernwaardenPage({ searchParams }: PageProps<"/portal/kernwaarden">) {
  const user = await requireStep("kernwaarden");
  const sp = await searchParams;
  const a = await getAssessment<KernwaardenData>(user.id, "kernwaarden");
  const data = a?.data ?? emptyKernwaarden;

  if (a?.status === "afgerond" && !sp.bewerken) {
    return (
      <>
        <PageTitle eyebrow="Verdieping · Afgerond" title="Volg jouw innerlijke kompas">
          <Link href="/portal/kernwaarden?bewerken=1" className="text-sm font-semibold text-brand-700">
            Aanpassen
          </Link>
        </PageTitle>
        <Card className="grid gap-8 bg-gradient-to-br from-white to-brand-50 md:grid-cols-[auto_1fr] md:items-center">
          <Compass className="mx-auto size-40" />
          <div>
            <p className="text-sm font-semibold text-brand-600">Jouw persoonlijke kompas</p>
            <p className="mt-3 whitespace-pre-line text-lg italic leading-relaxed">{data.kompas}</p>
          </div>
        </Card>
        <h2 className="mb-4 mt-10 text-xl font-bold">Jouw kernwaarden</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.core.map((v) => (
            <Card key={v} className="p-6!">
              <h3 className="text-lg font-bold text-brand-700">{v}</h3>
              <p className="mt-2 whitespace-pre-line text-ink-soft">{data.meanings[v]?.betekenis}</p>
              {data.meanings[v]?.gedrag && <p className="mt-3 whitespace-pre-line text-sm">{data.meanings[v].gedrag}</p>}
            </Card>
          ))}
        </div>
        <Card className="mt-6">
          <h2 className="text-lg font-bold">Waar liggen de accenten?</h2>
          <p className="mb-5 mt-1 text-sm text-ink-soft">Indeling naar de vier hoofdgroepen van waarden volgens Schwartz.</p>
          <ValueBalance balance={dimensionBalance(data.core)} />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageTitle
        eyebrow="Verdieping"
        title="Jouw kernwaarden"
        intro="Kernwaarden bepalen de kaders van je doen en laten. Hoe meer je je erdoor laat sturen, hoe meer ze een bron van energie worden."
      />
      <KernwaardenWizard initial={data} />
    </>
  );
}
