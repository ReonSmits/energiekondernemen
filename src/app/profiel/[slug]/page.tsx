import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Logo } from "@/components/logo";
import { ProfielSite } from "@/components/profiel-site/profiel-site";
import { db, schema } from "@/lib/db";
import { buildProfielData } from "@/lib/profiel-data";
import { getShareBySlug, hasAccess } from "@/lib/share";
import { setActionStatus } from "../../portal/actions";
import { UnlockForm } from "./unlock-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Persoonlijk profiel",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function GedeeldProfielPage({ params }: PageProps<"/profiel/[slug]">) {
  const { slug } = await params;
  const share = await getShareBySlug(slug);
  if (!share) notFound();

  if (!(await hasAccess(share))) {
    return (
      <main id="inhoud" className="grid min-h-dvh place-items-center bg-paper px-5 py-16">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-line sm:p-10">
          <Logo />
          <h1 className="mt-8 text-3xl font-bold">Persoonlijk profiel</h1>
          <p className="mt-2 text-ink-soft">Dit profiel is gedeeld met een wachtwoord. Je hebt het wachtwoord gekregen van degene die je de link stuurde.</p>
          <UnlockForm slug={slug} />
          <p className="mt-6 text-xs text-ink-soft">
            We bewaren een cookie zodat je het profiel 12 uur kunt bekijken zonder het wachtwoord opnieuw in te vullen. Zie onze{" "}
            <Link href="/cookies" className="underline">cookieverklaring</Link>.
          </p>
        </div>
      </main>
    );
  }

  const [subject] = await db.select().from(schema.users).where(eq(schema.users.id, share.userId));
  if (!subject) notFound();
  const data = await buildProfielData(subject, { readOnly: true, shared: { welzijn: share.showWelzijn, prive: share.showPrive } });

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link href="/" aria-label="Energiek Ondernemen, naar de website">
            <Logo />
          </Link>
          <span className="hidden text-sm text-ink-soft md:block">Gedeeld profiel van {subject.name} · alleen lezen</span>
          <Link href="/registreren" className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Zelf ook meedoen
          </Link>
        </div>
      </header>
      <main id="inhoud">
        <ProfielSite d={data} setStatus={setActionStatus} />
      </main>
    </>
  );
}
