import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/forms";
import { requireLogin } from "@/lib/auth";
import { site } from "@/lib/site";
import { acceptPrivacy, declinePrivacy } from "./actions";

export const metadata: Metadata = { title: "Welkom", robots: { index: false } };

/** Eerste keer inloggen na een uitnodiging: eerst akkoord met de privacyverklaring. */
export default async function AkkoordPage({ searchParams }: PageProps<"/akkoord">) {
  const user = await requireLogin();
  if (user.consentAt) redirect(user.role === "ondernemer" ? "/portal" : "/coach");
  const sp = await searchParams;
  const first = user.name.split(" ")[0];
  const ondernemer = user.role === "ondernemer";

  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Welkom, {first}</p>
      <h1 className="mt-1 text-2xl font-bold">Eerst even over je gegevens</h1>
      <p className="mt-3 text-ink-soft">
        {ondernemer
          ? "In je persoonlijke omgeving vul je dingen in over jezelf en je bedrijf. Daar gaan we zorgvuldig mee om:"
          : "In de coachomgeving werk je met persoonlijke gegevens van ondernemers. Daar gaan we zorgvuldig mee om:"}
      </p>
      <ul className="mt-4 space-y-2 text-sm text-ink-soft">
        {(ondernemer
          ? [
              "Je antwoorden en teksten staan versleuteld opgeslagen, op een server in Nederland.",
              "Alleen jij en je eigen coach zien ze. Elke inzage door je coach wordt vastgelegd.",
              "Na je traject kijkt je coach mee, tenzij je dat zelf uitzet.",
              "We gebruiken je gegevens alleen voor je coaching, nooit voor marketing.",
              "Je kunt je gegevens altijd downloaden of je account verwijderen.",
            ]
          : [
              "Je ziet alleen de ondernemers die aan jou zijn gekoppeld.",
              "Elke inzage en wijziging wordt vastgelegd.",
              "Gegevens van ondernemers gebruik je alleen voor hun coaching.",
            ]
        ).map((t) => (
          <li key={t} className="flex gap-2">
            <span aria-hidden className="text-brand-600">✓</span>
            {t}
          </li>
        ))}
      </ul>
      <form action={acceptPrivacy} className="mt-6 space-y-4">
        <label className="flex items-start gap-3 rounded-2xl bg-paper p-4 text-sm">
          <input type="checkbox" name="akkoord" required className="mt-1 accent-brand-600" />
          <span>
            Ik heb de{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-brand-700 underline">
              privacyverklaring
            </Link>{" "}
            (versie {site.legal.privacyVersion}) gelezen en ga ermee akkoord.
          </span>
        </label>
        {sp.fout && <p className="text-sm text-red-700">Vink het vakje aan om verder te gaan.</p>}
        <SubmitButton className="w-full">Akkoord, ga verder</SubmitButton>
      </form>
      <form action={declinePrivacy} className="mt-4 text-center">
        <button className="text-sm text-ink-soft underline hover:text-ink">Niet akkoord? Uitloggen en contact opnemen</button>
      </form>
    </>
  );
}
