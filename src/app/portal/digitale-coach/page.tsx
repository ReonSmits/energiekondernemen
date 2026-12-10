import type { Metadata } from "next";
import Link from "next/link";
import { CoachChat } from "@/components/coach-chat";
import { SubmitButton } from "@/components/forms";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getConversation } from "@/lib/ai/chat";
import { aiEnabled, aiLive, getCoachConfig } from "@/lib/ai/client";
import { giveAiConsent, newConversation, revokeAiConsent } from "./actions";

export const metadata: Metadata = { title: "Digitale coach" };

export default async function DigitaleCoachPage() {
  const user = await requireUser();
  const { naam } = await getCoachConfig();
  const firstName = user.name.split(" ")[0];

  if (!aiEnabled(user)) {
    return (
      <>
        <PageTitle eyebrow="Coaching" title={naam} />
        <Notice>De digitale coach is nog niet beschikbaar. Neem voor vragen contact op met je coach.</Notice>
      </>
    );
  }

  if (!user.aiConsentAt) {
    return (
      <>
        <PageTitle
          eyebrow="Coaching"
          title={naam}
          intro={`De AI-coach van Energiek Ondernemen staat altijd voor je klaar. Hij kent je profiel, stelt goede vragen en helpt je van inzicht naar actie. Voor de grote gesprekken blijft je eigen coach er.`}
        />
        <Card className="max-w-3xl">
          <h2 className="text-xl font-bold">Voordat je begint</h2>
          <ul className="mt-4 space-y-3 text-ink-soft">
            <li>
              <strong className="text-ink">Het is AI, geen mens.</strong> De AI-coach werkt met het taalmodel Claude van Anthropic. Antwoorden kunnen onvolledig of onjuist zijn. Het is geen medisch, psychologisch, juridisch of financieel advies.
            </li>
            <li>
              <strong className="text-ink">Wat er wordt gedeeld.</strong> Om je persoonlijk te helpen krijgt de AI-coach je voornaam, je antwoorden en uitkomsten uit de analyse, je doelen, je actieplan en je reflecties (om je een persoonlijke terugkoppeling te geven, mee te schrijven aan je teksten en op verzoek je profielpagina persoonlijker te maken). Ook de schrijfhulp van je coach mag ze dan gebruiken. Niet: je e-mailadres, gezondheidsgegevens, het privédeel van je drieluik en berichten van je coach.
            </li>
            <li>
              <strong className="text-ink">Hoe het wordt verwerkt.</strong> Je berichten gaan naar Anthropic om een antwoord te maken. Anthropic gebruikt ze niet om modellen te trainen. Je gesprek wordt versleuteld bij ons opgeslagen. Je coach leest het niet mee.
            </li>
            <li>
              <strong className="text-ink">Jij houdt de regie.</strong> Je kunt een gesprek altijd wissen en je toestemming intrekken. Dan wordt je hele gesprek verwijderd.
            </li>
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            Meer hierover lees je in de <Link href="/privacy" className="underline">privacyverklaring</Link>. Heb je het moeilijk of denk je aan zelfdoding? Bel 113 of 0800-0113, of chat via 113.nl.
          </p>
          <form action={giveAiConsent} className="mt-6">
            <SubmitButton>Ik begrijp het en wil beginnen</SubmitButton>
          </form>
        </Card>
      </>
    );
  }

  const conversation = await getConversation(user.id);
  return (
    <>
      <PageTitle eyebrow="Coaching" title={naam} intro="Stel je vraag. Wil je een actie in je actieplan? Zeg het en het wordt toegevoegd.">
        <div className="flex gap-2">
          {conversation.length > 0 && (
            <form action={newConversation}>
              <button className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand-400">Nieuw gesprek</button>
            </form>
          )}
        </div>
      </PageTitle>
      {!aiLive() && (
        <Notice>Demo: de AI-coach antwoordt hier met vooraf geschreven voorbeelden, niet met echte AI. Probeer vragen over energie, je team, geld of je doelen, of vraag om een actie.</Notice>
      )}
      <CoachChat key={conversation[0]?.id ?? "nieuw"} name={naam} initial={conversation} firstName={firstName} />
      <div className="mt-4 flex flex-col justify-between gap-3 text-sm text-ink-soft sm:flex-row">
        <p>
          De AI-coach kan zich vergissen. Liever een mens? <Link href="/portal/coach" className="underline">Neem contact op met je coach</Link>.
        </p>
        <form action={revokeAiConsent}>
          <button className="underline">Toestemming intrekken en gesprek wissen</button>
        </form>
      </div>
    </>
  );
}
