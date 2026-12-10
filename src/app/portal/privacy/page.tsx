import type { Metadata } from "next";
import Link from "next/link";
import { inputClass } from "@/components/forms";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { deleteAccount } from "../actions";

export const metadata: Metadata = { title: "Privacy en gegevens" };

export default async function PrivacyPage({ searchParams }: PageProps<"/portal/privacy">) {
  const user = await requireUser();
  const sp = await searchParams;
  return (
    <>
      <PageTitle eyebrow="Jouw gegevens" title="Privacy en gegevens" intro="Jij bent eigenaar van je gegevens. Hier kun je ze inzien, downloaden of verwijderen." />
      <div className="space-y-5">
        <Card>
          <h2 className="text-lg font-bold">Hoe we met je gegevens omgaan</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>• Je antwoorden, teksten en notities worden versleuteld opgeslagen (AES-256).</li>
            <li>• Alleen jij en je eigen coach kunnen je gegevens inzien. Elke inzage door een coach wordt gelogd.</li>
            <li>• Bij 360° feedback zie je alleen een gemiddelde van minimaal drie mensen. E-mailadressen van feedbackgevers worden na het invullen gewist.</li>
            <li>• We gebruiken je gegevens alleen voor je coachtraject, nooit voor marketing.</li>
          </ul>
          <dl className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Toestemming privacyverklaring</dt>
              <dd className="text-ink-soft">{user.consentAt ? `${user.consentAt.toLocaleDateString("nl-NL")} (versie ${user.consentVersion})` : "Via uitnodiging"}</dd>
            </div>
            <div>
              <dt className="font-semibold">Toestemming gezondheidsgegevens</dt>
              <dd className="text-ink-soft">{user.healthConsentAt ? user.healthConsentAt.toLocaleDateString("nl-NL") : "Niet gegeven"}</dd>
            </div>
          </dl>
          <Link href="/privacy" className="mt-4 inline-flex text-sm font-semibold text-brand-700">
            Lees de privacyverklaring →
          </Link>
        </Card>

        <Card>
          <h2 className="text-lg font-bold">Je gegevens downloaden</h2>
          <p className="mt-2 text-sm text-ink-soft">Download al je gegevens in een leesbaar bestand (JSON). Dit is je recht op inzage en dataportabiliteit.</p>
          <a href="/portal/privacy/export" className="mt-4 inline-flex rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-paper">
            Download mijn gegevens
          </a>
        </Card>

        <Card className="border-red-200">
          <h2 className="text-lg font-bold text-red-800">Account verwijderen</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Hiermee verwijder je je account en al je gegevens definitief: antwoorden, profiel, kernwaarden, plan, acties, notities en
            feedback. Dit kan niet ongedaan worden gemaakt.
          </p>
          {sp.fout && (
            <div className="mt-3">
              <Notice tone="warn">Typ het woord &quot;verwijderen&quot; om te bevestigen.</Notice>
            </div>
          )}
          <form action={deleteAccount} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input name="confirm" placeholder='Typ "verwijderen"' className={inputClass} aria-label="Bevestiging" />
            <button className="whitespace-nowrap rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800">
              Definitief verwijderen
            </button>
          </form>
        </Card>
      </div>
    </>
  );
}
