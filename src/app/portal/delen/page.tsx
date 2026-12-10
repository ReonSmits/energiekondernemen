import type { Metadata } from "next";
import Link from "next/link";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { ACCESS_HOURS, getShareForUser, LOCK_MINUTES, MAX_ATTEMPTS, MIN_PASSWORD, shareUrl } from "@/lib/share";
import { allSteps, stepStates } from "@/lib/steps";
import { renewShareLink, stopSharing } from "./actions";
import { CopyLink } from "./copy-link";
import { ShareForm } from "./share-form";

export const metadata: Metadata = { title: "Profiel delen" };

const datum = (d: Date) => d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });

export default async function DelenPage() {
  const user = await requireUser();
  const [share, progress] = await Promise.all([getShareForUser(user.id), getProgress(user.id)]);
  const { done } = stepStates(progress);
  const total = allSteps.length;
  const expired = share?.expiresAt && share.expiresAt < new Date();
  const geldig = !share ? "90" : !share.expiresAt ? "geen" : "90";

  return (
    <>
      <PageTitle
        eyebrow="Mijn profielpagina"
        title="Profiel delen"
        intro="Laat je profielpagina zien aan wie je wilt, bijvoorbeeld je partner, compagnon of verzekeraar. Je maakt een link en kiest zelf een wachtwoord. Zonder dat wachtwoord ziet niemand iets."
      />
      <div className="space-y-5">
        {done < total && (
          <Notice tone="warn">
            Je hebt {done} van de {total} stappen afgerond. Onderdelen die je nog niet hebt ingevuld, zijn op de gedeelde pagina niet te zien.
          </Notice>
        )}

        {share && (
          <Card>
            <h2 className="text-lg font-bold">{expired ? "Je link is verlopen" : "Je link"}</h2>
            {expired ? (
              <p className="mt-2 text-sm text-ink-soft">Kies hieronder een nieuwe geldigheid en sla op om de link weer te laten werken.</p>
            ) : (
              <>
                <p className="mt-2 text-sm text-ink-soft">
                  Stuur de link en het wachtwoord bij voorkeur apart, bijvoorbeeld de link per mail en het wachtwoord via een berichtje of telefoon.
                </p>
                <div className="mt-4">
                  <CopyLink url={shareUrl(share.slug)} />
                </div>
              </>
            )}
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-semibold">Werkt tot</dt>
                <dd className="text-ink-soft">{share.expiresAt ? datum(share.expiresAt) : "Tot je het uitzet"}</dd>
              </div>
              <div>
                <dt className="font-semibold">Keer bekeken</dt>
                <dd className="text-ink-soft">{share.views}</dd>
              </div>
              <div>
                <dt className="font-semibold">Laatst bekeken</dt>
                <dd className="text-ink-soft">{share.lastViewedAt ? datum(share.lastViewedAt) : "Nog niet"}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/mijn-profiel" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-paper">
                Bekijk mijn profielpagina
              </Link>
              <form action={renewShareLink}>
                <button className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-paper">Nieuwe link maken</button>
              </form>
              <form action={stopSharing}>
                <button className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-800 hover:bg-red-50">Delen stoppen</button>
              </form>
            </div>
            <p className="mt-3 text-xs text-ink-soft">Met een nieuwe link werkt de oude direct niet meer. Delen stoppen verwijdert de link en het wachtwoord.</p>
          </Card>
        )}

        <Card>
          <h2 className="mb-4 text-lg font-bold">{share ? "Instellingen" : "Deellink maken"}</h2>
          <ShareForm exists={!!share} welzijn={share?.showWelzijn ?? false} prive={share?.showPrive ?? false} geldig={geldig} minLength={MIN_PASSWORD} />
        </Card>

        <Card>
          <h2 className="text-lg font-bold">Goed om te weten</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>• De gedeelde pagina is alleen te bekijken. De ander kan niets aanpassen en ziet geen berichten van je coach.</li>
            <li>• Na {MAX_ATTEMPTS} keer een verkeerd wachtwoord wordt de link {LOCK_MINUTES} minuten geblokkeerd.</li>
            <li>• Wie het wachtwoord heeft ingevuld, kan de pagina {ACCESS_HOURS} uur bekijken zonder het opnieuw in te vullen. Kies je een nieuw wachtwoord, dan moet iedereen het opnieuw invullen.</li>
            <li>• Zoekmachines nemen de pagina niet op.</li>
            <li>
              • Wil je de pagina liever als bestand delen? Open <Link href="/mijn-profiel" className="underline">je profielpagina</Link> en kies Opslaan als PDF.
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}
