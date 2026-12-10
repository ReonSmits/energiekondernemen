"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { profielAiAan, verrijkProfielAction } from "./ai-actions";

export type AiBalkStatus = "toestemming" | "leeg" | "bezig" | "klaar" | "verouderd" | "uit" | "fout";

/** Balk boven de eigen profielpagina: persoonlijke teksten laten schrijven, vernieuwen of uitzetten. */
export function ProfielAiBalk({ status, at }: { status: AiBalkStatus; at: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [fout, setFout] = useState<string | null>(null);
  const [rondes, setRondes] = useState(0);

  useEffect(() => {
    if (status !== "bezig" || rondes >= 40) return;
    const t = setTimeout(() => {
      router.refresh();
      setRondes((n) => n + 1);
    }, 3000);
    return () => clearTimeout(t);
  }, [status, rondes, router]);

  const schrijf = () =>
    start(async () => {
      setFout(null);
      const r = await verrijkProfielAction();
      if (r.fout) setFout(r.fout);
      setRondes(0);
      router.refresh();
    });
  const zet = (aan: boolean) => start(() => profielAiAan(aan));

  const knop = "rounded-full px-3 py-1.5 font-semibold disabled:opacity-60";
  const datum = at ? new Date(at).toLocaleDateString("nl-NL", { day: "numeric", month: "long" }) : null;

  let tekst: React.ReactNode;
  let acties: React.ReactNode = null;
  switch (status) {
    case "toestemming":
      tekst = <>Wil je dat de AI-coach dit profiel persoonlijker maakt, met een portret van jou als ondernemer en eigen inzichten?</>;
      acties = (
        <Link href="/portal/digitale-coach" className={`${knop} bg-brand-600 text-white hover:bg-brand-700`}>
          Zet de AI-coach aan
        </Link>
      );
      break;
    case "leeg":
      tekst = <>Laat de AI-coach je profiel persoonlijker maken: een portret van jou als ondernemer, je eigen kracht en wat opvalt als je alles naast elkaar legt. Je eigen teksten blijven staan.</>;
      acties = (
        <button type="button" onClick={schrijf} disabled={pending} className={`${knop} bg-brand-600 text-white hover:bg-brand-700`}>
          ✨ Maak mijn profiel persoonlijk
        </button>
      );
      break;
    case "bezig":
      tekst =
        rondes < 40 ? (
          <span className="flex items-center gap-3">
            <span className="size-3 animate-ping rounded-full bg-brand-500" aria-hidden />
            De AI-coach leest je profiel en schrijft je persoonlijke teksten. Dat duurt meestal minder dan een minuut.
          </span>
        ) : (
          <>Het schrijven duurt langer dan normaal. Kom straks nog eens terug.</>
        );
      break;
    case "fout":
      tekst = <>Het schrijven is niet gelukt. Probeer het nog een keer.</>;
      acties = (
        <button type="button" onClick={schrijf} disabled={pending} className={`${knop} bg-brand-600 text-white hover:bg-brand-700`}>
          Opnieuw proberen
        </button>
      );
      break;
    case "uit":
      tekst = <>De persoonlijke teksten van de AI-coach staan uit. Je ziet alleen je eigen teksten en de standaardteksten.</>;
      acties = (
        <button type="button" onClick={() => zet(true)} disabled={pending} className={`${knop} bg-paper ring-1 ring-line hover:bg-brand-50`}>
          Weer aanzetten
        </button>
      );
      break;
    default:
      tekst =
        status === "verouderd" ? (
          <>Je hebt sinds {datum} nieuwe dingen ingevuld. Laat de AI-coach de persoonlijke teksten bijwerken.</>
        ) : (
          <>
            ✨ Delen van dit profiel zijn persoonlijk geschreven met de AI-coach{datum ? ` (${datum})` : ""}. Je eigen teksten in Mijn verhaal gaan altijd voor.
          </>
        );
      acties = (
        <>
          <button
            type="button"
            onClick={schrijf}
            disabled={pending}
            className={`${knop} ${status === "verouderd" ? "bg-brand-600 text-white hover:bg-brand-700" : "bg-paper ring-1 ring-line hover:bg-brand-50"}`}
          >
            {status === "verouderd" ? "✨ Bijwerken" : "Opnieuw schrijven"}
          </button>
          <button type="button" onClick={() => zet(false)} disabled={pending} className={`${knop} text-ink-soft hover:text-ink`}>
            Uitzetten
          </button>
        </>
      );
  }

  return (
    <div className="border-b border-line bg-brand-50/70 text-sm print:hidden" role="status" aria-live="polite">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <p className="m-0 max-w-3xl text-ink">{tekst}</p>
        {acties && <span className="flex flex-wrap gap-2">{acties}</span>}
        {fout && <p className="m-0 w-full font-semibold text-red-700">{fout}</p>}
      </div>
    </div>
  );
}
