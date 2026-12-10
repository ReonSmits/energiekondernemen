"use client";

import Link from "next/link";
import { createContext, useContext, useId, useState, useTransition, type ReactNode } from "react";
import { schrijfhulp } from "@/app/schrijfhulp-actions";
import { inputClass } from "./input-class";

type Status = "aan" | "toestemming" | "uit";
const Ctx = createContext<{ status: Status; naam: string }>({ status: "uit", naam: "de digitale coach" });

/** Zet de schrijfhulp aan voor alles eronder. "toestemming": de AI staat aan, maar de ondernemer heeft nog geen toestemming gegeven. */
export function SchrijfhulpProvider({ status, naam, children }: { status: Status; naam: string; children: ReactNode }) {
  return <Ctx.Provider value={{ status, naam }}>{children}</Ctx.Provider>;
}

type Props = {
  /** Sleutel van het veld in src/lib/ai/schrijfhulp.ts. */
  veld: string;
  /** Naam van het invoerveld in hetzelfde formulier. */
  target?: string;
  /** Of, voor een gecontroleerd veld: de huidige waarde en wat er moet gebeuren met de nieuwe tekst. */
  value?: string;
  onApply?: (tekst: string) => void;
  /** Waar het over gaat, bijvoorbeeld de naam van een kernwaarde. */
  onderwerp?: string;
  /** Naam van een veld in hetzelfde formulier dat het onderwerp aanvult, bijvoorbeeld de titel van een advies. */
  onderwerpVeld?: string;
  /** Voor de coach: de ondernemer over wie het gaat. */
  ondernemerId?: string;
  /** Voor de coach: of het profiel van de ondernemer mee mag (toestemming voor de digitale coach). */
  profielGedeeld?: boolean;
  invoerHint?: string;
};

type Veldje = HTMLInputElement | HTMLTextAreaElement;

/** Zet een waarde zo in een veld dat ook React het merkt. */
function zetWaarde(el: Veldje, tekst: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, tekst);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.focus();
}

/**
 * Laat de digitale coach meeschrijven aan een tekst. De schrijver geeft desgewenst een paar steekwoorden;
 * de AI gebruikt daarnaast wat de ondernemer eerder invulde. Er wordt niets opgeslagen tot de schrijver zelf opslaat.
 */
export function Schrijfhulp({ veld, target, value, onApply, onderwerp = "", onderwerpVeld, ondernemerId, profielGedeeld = true, invoerHint }: Props) {
  const { status } = useContext(Ctx);
  const [open, setOpen] = useState(false);
  const [invoer, setInvoer] = useState("");
  const [voorstel, setVoorstel] = useState("");
  const [fout, setFout] = useState("");
  // Of er al tekst in het veld staat; bij een ongecontroleerd veld bijgewerkt bij openen en na een actie.
  const [veldGevuld, setVeldGevuld] = useState(false);
  const [pending, start] = useTransition();
  const id = useId();
  const coach = !!ondernemerId;

  if (status === "uit") return null;
  if (status === "toestemming")
    return (
      <p className="mt-1.5 text-right text-xs">
        <Link href="/portal/digitale-coach" className="font-semibold text-brand-700 hover:underline">
          ✨ Laat de AI-coach meeschrijven
        </Link>
      </p>
    );

  // Het formulier vinden we vanuit de knop waarop geklikt is.
  const veldEl = (bron: Element, name?: string) => (name ? ((bron.closest("form")?.elements.namedItem(name) as Veldje | null) ?? null) : null);
  const huidig = (bron: Element) => (target ? (veldEl(bron, target)?.value ?? "") : (value ?? ""));

  function vraag(bron: Element, modus: "nieuw" | "verbeter" | "korter" | "concreter") {
    setFout("");
    const tekstNu = huidig(bron);
    setVeldGevuld(!!tekstNu.trim());
    const extra = onderwerpVeld ? veldEl(bron, onderwerpVeld)?.value.trim() : "";
    start(async () => {
      const res = await schrijfhulp({ veld, modus, invoer, huidig: tekstNu, onderwerp: [onderwerp, extra].filter(Boolean).join(": "), ondernemerId });
      if (res.tekst) setVoorstel(res.tekst);
      else setFout(res.fout ?? "Dat lukte niet.");
    });
  }

  function gebruik(bron: Element, toevoegen: boolean) {
    const nu = huidig(bron).trim();
    const nieuw = toevoegen && nu ? `${nu}\n\n${voorstel}` : voorstel;
    if (onApply) onApply(nieuw);
    else {
      const el = veldEl(bron, target);
      if (el) zetWaarde(el, nieuw);
    }
    setVoorstel("");
    setVeldGevuld(!!nieuw.trim());
    setOpen(false);
  }

  const heeftTekst = value !== undefined ? !!value.trim() : veldGevuld;
  const openen = (bron: Element) => {
    setVeldGevuld(!!huidig(bron).trim());
    setOpen(true);
  };
  const knop = "rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50";

  return (
    <div className="mt-2">
      {!open ? (
        <div className="text-right">
          <button type="button" onClick={(e) => openen(e.currentTarget)} className={`${knop} bg-brand-50 text-brand-700 hover:bg-brand-100`} aria-expanded={false} aria-controls={id}>
            ✨ {coach ? "Help me schrijven" : "Schrijf mee met de AI-coach"}
          </button>
        </div>
      ) : (
        <div id={id} className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-brand-800">✨ {coach ? "Schrijfhulp" : "De AI-coach schrijft mee"}</p>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-ink-soft hover:text-ink" aria-label="Schrijfhulp sluiten">
              Sluiten
            </button>
          </div>
          <label className="mt-2 block">
            <span className="block text-xs text-ink-soft">
              {invoerHint ??
                (coach
                  ? profielGedeeld
                    ? "Wat wil je kwijt? Een paar steekwoorden of losse gedachten. Mag ook leeg: dan gebruikt de schrijfhulp het profiel van de ondernemer."
                    : "Wat wil je kwijt? Geef een paar steekwoorden. Het profiel van deze ondernemer gaat niet mee: die heeft de digitale coach niet aangezet."
                  : "Waar denk je aan? Een paar steekwoorden of losse gedachten. Mag ook leeg: dan gebruik ik wat je eerder hebt ingevuld.")}
            </span>
            <textarea value={invoer} onChange={(e) => setInvoer(e.target.value)} rows={2} maxLength={1500} className={`${inputClass} mt-1 bg-white text-sm`} />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={pending} onClick={(e) => vraag(e.currentTarget, "nieuw")} className={`${knop} bg-brand-600 text-white hover:bg-brand-700`}>
              {heeftTekst ? "Schrijf een nieuwe versie" : "Schrijf een eerste versie"}
            </button>
            {heeftTekst &&
              (
                [
                  ["verbeter", "Verbeter mijn tekst"],
                  ["korter", "Korter"],
                  ["concreter", "Concreter"],
                ] as const
              ).map(([m, l]) => (
                <button key={m} type="button" disabled={pending} onClick={(e) => vraag(e.currentTarget, m)} className={`${knop} bg-white text-ink ring-1 ring-line hover:ring-brand-300`}>
                  {l}
                </button>
              ))}
          </div>
          {pending && (
            <p className="mt-3 text-sm text-ink-soft" role="status">
              Even schrijven…
            </p>
          )}
          {fout && <p className="mt-3 text-sm text-red-700">{fout}</p>}
          {voorstel && !pending && (
            <div className="mt-3 rounded-xl bg-white p-4 ring-1 ring-line">
              <p className="whitespace-pre-line text-sm">{voorstel}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={(e) => gebruik(e.currentTarget, false)} className={`${knop} bg-brand-600 text-white hover:bg-brand-700`}>
                  Gebruik deze tekst
                </button>
                {heeftTekst && (
                  <button type="button" onClick={(e) => gebruik(e.currentTarget, true)} className={`${knop} bg-white text-ink ring-1 ring-line`}>
                    Zet onder mijn tekst
                  </button>
                )}
                <button type="button" onClick={() => setVoorstel("")} className={`${knop} text-ink-soft hover:text-ink`}>
                  Weggooien
                </button>
              </div>
              <p className="mt-2 text-xs text-ink-soft">
                {coach ? "Een concept: maak het je eigen." : "Een voorstel: maak het je eigen."} Er wordt pas iets bewaard als je opslaat.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
