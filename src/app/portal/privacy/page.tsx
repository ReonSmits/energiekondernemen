import type { Metadata } from "next";
import { getContact } from "@/lib/contacts";
import Link from "next/link";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { aiEnabled } from "@/lib/ai/client";
import { revokeAiConsent } from "../digitale-coach/actions";
import { requireUser } from "@/lib/auth";
import { site } from "@/lib/site";
import { getShareForUser } from "@/lib/share";
import { deleteAccount, revokeHealthConsent } from "../actions";

export const metadata: Metadata = { title: "Privacy en gegevens" };

export default async function PrivacyPage({ searchParams }: PageProps<"/portal/privacy">) {
  const user = await requireUser();
  const sp = await searchParams;
  const share = await getShareForUser(user.id);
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
              <dd className="text-ink-soft">{user.consentAt ? `${user.consentAt.toLocaleDateString("nl-NL")} (versie ${user.consentVersion})` : "Nog niet gegeven"}</dd>
            </div>
            <div>
              <dt className="font-semibold">Toestemming gezondheidsgegevens</dt>
              <dd className="text-ink-soft">{user.healthConsentAt ? user.healthConsentAt.toLocaleDateString("nl-NL") : "Niet gegeven"}</dd>
            </div>
          </dl>
          {sp.gezondheid && (
            <div className="mt-4">
              <Notice tone="success">Je toestemming is ingetrokken en de gezondheidsgegevens in je intake zijn gewist.</Notice>
            </div>
          )}
          {user.healthConsentAt && (
            <form action={revokeHealthConsent} className="mt-4">
              <button className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-paper">
                Toestemming gezondheidsgegevens intrekken
              </button>
            </form>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-brand-700">
            <Link href="/privacy">Lees de privacyverklaring →</Link>
            <Link href="/cookies">Cookieverklaring →</Link>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold">Profiel delen</h2>
          <p className="mt-2 text-sm text-ink-soft">
            {share
              ? `Je profielpagina is gedeeld met een link en wachtwoord${share.expiresAt ? `, tot ${share.expiresAt.toLocaleDateString("nl-NL")}` : ""}. De link is ${share.views} keer geopend.`
              : "Je profielpagina is niet gedeeld."}
          </p>
          <Link href="/portal/delen" className="mt-4 inline-flex text-sm font-semibold text-brand-700">
            {share ? "Delen beheren of stoppen →" : "Profiel delen →"}
          </Link>
        </Card>

        {aiEnabled(user) && (
          <Card>
            <h2 className="text-lg font-bold">Digitale coach</h2>
            <p className="mt-2 text-sm text-ink-soft">
              {user.aiConsentAt
                ? `Je hebt op ${user.aiConsentAt.toLocaleDateString("nl-NL")} toestemming gegeven voor de digitale coach. Je gesprek staat versleuteld opgeslagen en je coach leest het niet mee. Trek je je toestemming in, dan wordt je gesprek verwijderd.`
                : "Je gebruikt de digitale coach niet. Er gaan geen gegevens naar de AI-dienst."}
            </p>
            {user.aiConsentAt && (
              <form action={revokeAiConsent} className="mt-4">
                <button className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-paper">Toestemming intrekken en gesprek wissen</button>
              </form>
            )}
          </Card>
        )}

        <Card>
          <h2 className="text-lg font-bold">Je gegevens downloaden</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Download al je gegevens in een leesbaar bestand (JSON), inclusief het logboek van wie je gegevens heeft ingezien. Dit is je recht op inzage
            en dataportabiliteit. Klopt er iets niet, pas het dan aan in de betreffende stap (recht op rectificatie). Voor bezwaar, beperking of een
            andere vraag mail je naar {getContact("email")?.label}.
          </p>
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
