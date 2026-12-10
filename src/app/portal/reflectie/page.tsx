import type { Metadata } from "next";
import Link from "next/link";
import { Field, SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { requireStep } from "@/lib/auth";
import { getAssessment } from "@/lib/data";
import { emptyDoelen, perspectieven, type DoelenData } from "@/lib/instruments/verdieping";
import { doelStatussen, getReflections, type ReflectieAnalyse } from "@/lib/reflectie";
import { aiEnabled, getCoachConfig } from "@/lib/ai/client";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { WachtOpAnalyse } from "./wacht";
import { deleteReflectie, requestCoachTalk, saveReflectie, saveReflectieInstellingen } from "../actions";
import { Schrijfhulp } from "@/components/schrijfhulp";

export const metadata: Metadata = { title: "Reflectie" };

/** Elke maand een andere denkvraag, als inspiratie bij de reflectie. */
const denkvragen = [
  "Waar kreeg je deze maand energie van, en hoe krijg je daar meer van?",
  "Welke beslissing heb je uitgesteld, en wat heb je nodig om hem te nemen?",
  "Welke van je kernwaarden kwam deze maand het meest naar voren?",
  "Wat zou je doen als je zeker wist dat het niet kon mislukken?",
  "Wie heeft je deze maand geholpen, en weet die persoon dat?",
  "Waar zeg je te vaak ja tegen?",
  "Welk moment van deze maand wil je onthouden?",
  "Wat zou je tegen jezelf van een jaar geleden zeggen?",
  "Wat kun je loslaten of overdragen, zodat er ruimte komt?",
  "Hoe zou je dag eruitzien als alles klopt met je ikigai?",
  "Welk klein ritueel helpt je om de balans te houden?",
  "Waar ben je dit jaar het meest trots op?",
];

/** Een reflectie van de laatste vijf minuten: de terugkoppeling kan nog onderweg zijn. */
const isRecent = (d: Date) => Date.now() - d.getTime() < 5 * 60_000;

const datum = (d: Date) => d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });

export default async function ReflectiePage({ searchParams }: PageProps<"/portal/reflectie">) {
  const user = await requireStep("reflectie");
  const sp = await searchParams;
  const [reflecties, doelenRow] = await Promise.all([getReflections(user.id), getAssessment<DoelenData>(user.id, "doelen")]);
  const doelen = { ...emptyDoelen, ...doelenRow?.data };
  const metDoel = perspectieven.filter((p) => doelen[p.key]?.titel);
  const laatste = reflecties[0];
  const first = user.name.split(" ")[0];
  const denkvraag = denkvragen[new Date().getMonth()];
  const [coachNaam, aiNaam] = await Promise.all([
    user.coachId ? db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, user.coachId)).then((r) => r[0]?.name ?? null) : null,
    getCoachConfig().then((c) => c.naam),
  ]);
  // Wachten op de digitale coach: alleen bij een reflectie van de laatste paar minuten.
  const wachten = !!laatste && !laatste.analyse && aiEnabled(user) && !!user.aiConsentAt && isRecent(laatste.createdAt);

  return (
    <>
      <PageTitle
        eyebrow="Fase 4 · Na het traject"
        title="Even stilstaan"
        intro={
          user.trajectEndedAt
            ? `Je traject is afgerond, maar je groei gaat door. Neem elke maand tien minuten om terug en vooruit te kijken: hoe is je energie, hoe staan je doelen ervoor en waar wil je je op richten?`
            : "Kijk regelmatig even terug en vooruit. Je reflecties helpen jou, en als je wilt ook het gesprek met je coach."
        }
      />

      {user.trajectEndedAt && (
        <div className="mb-6">
          <Notice tone="success">
            <strong>Je omgeving blijft van jou.</strong> Je traject is afgerond op {datum(user.trajectEndedAt)}. Je profiel, doelen, actieplan en plan
            blijven bewaard en je kunt alles blijven aanpassen. Je coach kan blijven meekijken; wil je dat niet, zet het dan hieronder uit.
          </Notice>
        </div>
      )}
      {sp.gesprek && (
        <div className="mb-6">
          <Notice tone="success">
            {sp.gesprek === "al" ? (
              <>Je hebt vandaag al een gesprek aangevraagd. Je coach neemt contact met je op.</>
            ) : (
              <>
                <strong>Je verzoek is verstuurd.</strong> {coachNaam?.split(" ")[0] ?? "Je coach"} krijgt een mail en neemt contact met je op om een moment te
                plannen.
              </>
            )}
          </Notice>
        </div>
      )}
      {laatste && (laatste.analyse || wachten) && (
        <section className="mb-6" aria-labelledby="terugkoppeling">
          <h2 id="terugkoppeling" className="mb-3 text-xl font-bold">
            Terugkoppeling op je reflectie van {datum(laatste.createdAt)}
          </h2>
          {laatste.analyse ? (
            <AnalyseKaart analyse={laatste.analyse} coachNaam={coachNaam} />
          ) : (
            <Card>
              <WachtOpAnalyse naam={aiNaam} />
            </Card>
          )}
        </section>
      )}
      {sp.opgeslagen && (
        <Card className="mb-6 border-emerald-200! bg-emerald-50!">
          <p className="font-bold text-emerald-900">Opgeslagen. Mooi dat je de tijd nam, {first}.</p>
          <p className="mt-1 text-sm text-emerald-900">Een reflectie werkt het best als je er iets mee doet. Kies er één:</p>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            {[
              { href: "/portal/acties", t: "Zet je focus als actie in je actieplan" },
              { href: "/portal/doelen", t: "Stel een doel bij of kies een nieuw doel" },
              { href: "/portal/verhaal", t: "Werk je verhaal op je profielpagina bij" },
              { href: "/portal/coach", t: "Deel wat je bezighoudt met je coach" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 font-semibold ring-1 ring-emerald-200 hover:ring-emerald-400">
                  {l.t} <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {reflecties.length === 0 && (
        <Card className="mb-6">
          <h2 className="text-lg font-bold">Zo werkt de maandelijkse reflectie</h2>
          <ol className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
            {[
              ["Cijfers", "Geef je energie en je balans een cijfer. Op gevoel, zonder lang na te denken."],
              ["Doelen", "Kijk per doel: ben je op koers, moet je bijsturen of heb je het bereikt?"],
              ["Terugkijken", "Wat ging goed en wat heb je geleerd? Groot of klein, het telt allemaal."],
              ["Vooruitkijken", "Kies één of twee dingen voor de komende maand. Die zie je de volgende keer terug."],
            ].map(([t, x], i) => (
              <li key={t} className="rounded-2xl bg-paper p-4">
                <span className="grid size-7 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                <p className="mt-2 font-semibold">{t}</p>
                <p className="mt-1 text-ink-soft">{x}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-ink-soft">Plan er een vast moment voor, bijvoorbeeld de eerste maandag van de maand. Tien minuten is genoeg.</p>
        </Card>
      )}
      {sp.fout && (
        <div className="mb-6">
          <Notice tone="warn">Vul je energie en balans in met een cijfer van 1 tot 10.</Notice>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <h2 className="text-xl font-bold">Nieuwe reflectie</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {laatste ? `Je vorige reflectie was op ${datum(laatste.createdAt)}.` : "Dit is je eerste reflectie."} Er zijn geen goede of foute
            antwoorden.
          </p>
          <form action={saveReflectie} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Cijfer name="energie" label="Hoe energiek voel je je?" schaal="1 = leeg, 10 = bruisend" vorige={laatste?.energie} />
              <Cijfer name="balans" label="Hoe is je balans werk-privé?" schaal="1 = werk slokt alles op, 10 = in evenwicht" vorige={laatste?.balans} />
            </div>
            {metDoel.length > 0 && (
              <fieldset>
                <legend className="text-sm font-semibold">Hoe staan je doelen ervoor?</legend>
                <div className="mt-2 space-y-3">
                  {metDoel.map((p) => (
                    <div key={p.key} className="rounded-2xl bg-paper p-3">
                      <p className="text-sm">
                        <span className="text-ink-soft">{p.label}:</span> <strong>{doelen[p.key].titel}</strong>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {doelStatussen.map((st) => (
                          <label key={st.key} className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm ring-1 ring-line has-[:checked]:bg-brand-600 has-[:checked]:text-white">
                            <input type="radio" name={`doel.${p.key}`} value={st.key} defaultChecked={laatste?.doelen[p.key] === st.key} className="sr-only" />
                            {st.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-ink-soft">
                  Bijsturen is geen falen: het betekent dat je eerlijk kijkt. Doel bereikt of wil je het bijstellen?{" "}
                  <Link href="/portal/doelen" className="font-semibold text-brand-700 underline">
                    Pas je doelen aan
                  </Link>
                  .
                </p>
              </fieldset>
            )}
            <Field label="Wat ging er goed?" hint="Groot of klein. Waar ben je trots op? Welk moment gaf je energie?">
              <textarea name="goed" rows={3} maxLength={2000} className={inputClass} />
            </Field>
            <Field label="Wat heb je geleerd?" hint="Over jezelf, je bedrijf of je manier van werken. Wat zou je een volgende keer anders doen?">
              <textarea name="geleerd" rows={3} maxLength={2000} className={inputClass} />
            </Field>
            <Field label="Waar richt je je de komende maand op?" hulp={<Schrijfhulp veld="reflectie.focus" target="focus" />} hint={laatste?.focus ? "Eén of twee dingen. Klein is goed. Heeft je vorige focus gewerkt? Dan mag je hem houden." : "Eén of twee dingen. Klein is goed."}>
              <textarea name="focus" rows={3} maxLength={2000} defaultValue="" className={inputClass} />
            </Field>
            <SubmitButton>Reflectie opslaan</SubmitButton>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="border-transparent! bg-gradient-to-br from-brand-700 to-brand-900 text-white">
            <p className="text-xs font-semibold tracking-wide text-sun-300 uppercase">Denkvraag van deze maand</p>
            <p className="mt-2 text-lg font-semibold">{denkvraag}</p>
            <p className="mt-2 text-sm text-brand-100">Neem hem mee in je reflectie, of laat hem een paar dagen rondzingen.</p>
          </Card>
          <Card>
            <h2 className="text-xl font-bold">Zo ontwikkel je je</h2>
            {reflecties.length >= 2 ? (
              <Trend data={[...reflecties].reverse()} />
            ) : (
              <p className="mt-2 text-sm text-ink-soft">Na twee reflecties zie je hier hoe je energie en balans zich ontwikkelen.</p>
            )}
            {laatste?.focus && (
              <div className="mt-5 rounded-2xl bg-sun-300/30 p-4">
                <p className="text-xs font-semibold text-ink-soft">Je focus sinds {datum(laatste.createdAt)}</p>
                <p className="mt-1 whitespace-pre-line">{laatste.focus}</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Instellingen</h2>
            <form action={saveReflectieInstellingen} className="mt-4 space-y-3 text-sm">
              <label className="flex items-start gap-3">
                <input type="checkbox" name="herinnering" defaultChecked={user.reflectReminder} className="mt-1 accent-brand-600" />
                <span>
                  <strong>Maandelijkse herinnering</strong>
                  <span className="block text-ink-soft">Een mail als je een maand geen reflectie hebt gedaan.</span>
                </span>
              </label>
              {user.trajectEndedAt && (
                <label className="flex items-start gap-3">
                  <input type="checkbox" name="coach" defaultChecked={user.coachAfterTraject} className="mt-1 accent-brand-600" />
                  <span>
                    <strong>Mijn coach mag blijven meekijken</strong>
                    <span className="block text-ink-soft">Staat standaard aan, zodat jullie contact kunnen houden. Zet je het uit, dan ziet je coach je gegevens niet meer. Je kunt het altijd weer aanzetten.</span>
                  </span>
                </label>
              )}
              <SubmitButton className="py-2! text-sm">Opslaan</SubmitButton>
            </form>
          </Card>
        </div>
      </div>

      {reflecties.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Eerdere reflecties</h2>
          <div className="space-y-4">
            {reflecties.map((r) => (
              <details key={r.id} className="group rounded-3xl border border-line bg-white p-5" open={r === laatste}>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="font-semibold">{datum(r.createdAt)}</span>
                  <span className="flex gap-2 text-xs">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">Energie {r.energie}</span>
                    <span className="rounded-full bg-sun-300/40 px-2.5 py-1 font-semibold">Balans {r.balans}</span>
                  </span>
                </summary>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                  {(
                    [
                      ["Wat ging goed", r.goed],
                      ["Wat ik leerde", r.geleerd],
                      ["Mijn focus", r.focus],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs font-semibold text-ink-soft">{k}</dt>
                      <dd className="mt-1 whitespace-pre-line">{v || "–"}</dd>
                    </div>
                  ))}
                </dl>
                {Object.keys(r.doelen).length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-2 text-xs">
                    {perspectieven
                      .filter((p) => r.doelen[p.key])
                      .map((p) => (
                        <span key={p.key} className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-line">
                          {p.label}: {doelStatussen.find((d) => d.key === r.doelen[p.key])?.label}
                        </span>
                      ))}
                  </p>
                )}
                {r.analyse && r !== laatste && (
                  <div className="mt-4 rounded-2xl bg-paper p-4 text-sm">
                    <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
                      <SignaalBadge signaal={r.analyse.signaal} /> Terugkoppeling
                    </p>
                    <p className="mt-2">{r.analyse.samenvatting}</p>
                  </div>
                )}
                <form action={deleteReflectie.bind(null, r.id)} className="mt-3 text-right">
                  <button className="text-xs text-ink-soft hover:text-red-700">Verwijderen</button>
                </form>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Cijfer({ name, label, schaal, vorige }: { name: string; label: string; schaal: string; vorige?: number }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <p className="text-xs text-ink-soft">{schaal}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <label
            key={n}
            className="grid size-9 cursor-pointer place-items-center rounded-full bg-paper text-sm font-semibold ring-1 ring-line has-[:checked]:bg-brand-600 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-500"
          >
            <input type="radio" name={name} value={n} required className="sr-only" />
            {n}
          </label>
        ))}
      </div>
      {vorige !== undefined && <p className="mt-1 text-xs text-ink-soft">Vorige keer: {vorige}</p>}
    </fieldset>
  );
}

/** Eenvoudige lijngrafiek van energie en balans over de reflecties. */
function Trend({ data }: { data: { createdAt: Date; energie: number; balans: number }[] }) {
  const w = 320;
  const h = 140;
  const x = (i: number) => 20 + (i * (w - 40)) / Math.max(1, data.length - 1);
  const y = (v: number) => h - 20 - ((v - 1) * (h - 40)) / 9;
  const line = (k: "energie" | "balans") => data.map((d, i) => `${x(i)},${y(d[k])}`).join(" ");
  return (
    <figure className="mt-3">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Verloop van energie en balans" className="w-full">
        {[1, 5, 10].map((v) => (
          <g key={v}>
            <line x1="20" x2={w - 20} y1={y(v)} y2={y(v)} stroke="#ece3da" />
            <text x="4" y={y(v) + 4} fontSize="10" fill="#5f4f47">
              {v}
            </text>
          </g>
        ))}
        <polyline points={line("balans")} fill="none" stroke="#fbbf3c" strokeWidth="3" strokeLinejoin="round" />
        <polyline points={line("energie")} fill="none" stroke="#dc4d0e" strokeWidth="3" strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={i} cx={x(i)} cy={y(d.energie)} r="3.5" fill="#dc4d0e" />
        ))}
      </svg>
      <figcaption className="mt-1 flex gap-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 rounded bg-brand-600" /> Energie
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 rounded bg-sun-400" /> Balans
        </span>
        <span className="ml-auto">
          {data[0].createdAt.toLocaleDateString("nl-NL", { month: "short" })} – {data.at(-1)!.createdAt.toLocaleDateString("nl-NL", { month: "short" })}
        </span>
      </figcaption>
    </figure>
  );
}

const signalen = {
  goed: { label: "Op koers", className: "bg-emerald-100 text-emerald-800" },
  "let-op": { label: "Let op", className: "bg-sun-300/50 text-ink" },
  gesprek: { label: "Tijd voor een gesprek", className: "bg-brand-100 text-brand-800" },
} as const;

function SignaalBadge({ signaal }: { signaal: ReflectieAnalyse["signaal"] }) {
  const s = signalen[signaal];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.className}`}>{s.label}</span>;
}

/** De terugkoppeling op een reflectie, met advies en zo nodig een gespreksverzoek bij de coach. */
function AnalyseKaart({ analyse: a, coachNaam }: { analyse: ReflectieAnalyse; coachNaam: string | null }) {
  const coachVoornaam = coachNaam?.split(" ")[0];
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-brand-600">{a.bron === "ai" ? `${a.coach ?? "Je digitale coach"} leest mee` : "Automatische terugkoppeling"}</p>
        <SignaalBadge signaal={a.signaal} />
      </div>
      <p className="mt-3 text-lg">{a.samenvatting}</p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {a.sterk && (
          <div className="rounded-2xl bg-emerald-50 p-4">
            <dt className="text-xs font-semibold text-emerald-800">Wat goed gaat</dt>
            <dd className="mt-1 text-sm">{a.sterk}</dd>
          </div>
        )}
        {a.aandacht && (
          <div className="rounded-2xl bg-sun-300/30 p-4">
            <dt className="text-xs font-semibold text-ink-soft">Wat aandacht vraagt</dt>
            <dd className="mt-1 text-sm">{a.aandacht}</dd>
          </div>
        )}
      </dl>
      {a.adviezen.length > 0 && (
        <>
          <h3 className="mt-6 font-bold">Advies voor de komende maand</h3>
          <ol className="mt-3 grid gap-3 md:grid-cols-3">
            {a.adviezen.map((ad, i) => (
              <li key={i} className="rounded-2xl border border-line p-4">
                <p className="text-xs font-semibold text-ink-soft">Advies {i + 1}</p>
                <p className="mt-1 font-bold">{ad.titel}</p>
                <p className="mt-1 text-sm text-ink-soft">{ad.tekst}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      {a.hulp && (
        <div className="mt-6 rounded-2xl border-2 border-brand-600 bg-brand-50 p-5 text-sm">
          <p className="font-bold">Het klinkt alsof het zwaar is. Je hoeft dit niet alleen te doen.</p>
          <p className="mt-1">
            Praat erover met je huisarts. Denk je aan zelfdoding, bel dan 113 (gratis via 0800-0113) of chat via 113.nl. Dag en nacht bereikbaar.
          </p>
        </div>
      )}
      {a.signaal === "gesprek" && (
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
          <p className="font-bold">Plan een persoonlijk gesprek{coachVoornaam ? ` met ${coachVoornaam}` : " met je coach"}</p>
          <p className="mt-1 text-sm text-brand-100">{a.gesprekReden}</p>
          {coachNaam ? (
            <form action={requestCoachTalk} className="mt-4 space-y-3">
              <label className="block text-sm">
                <span className="text-brand-100">Wil je er iets bij zeggen? (mag leeg blijven, je reflectie zelf gaat niet mee)</span>
                <textarea name="bericht" rows={2} maxLength={1000} className="mt-1 w-full rounded-xl border-0 bg-white/95 p-3 text-ink" />
              </label>
              <SubmitButton className="bg-sun-400! text-ink! hover:bg-sun-300!">Vraag {coachVoornaam} om een gesprek</SubmitButton>
            </form>
          ) : (
            <Link href="/contact" className="mt-4 inline-block rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-ink">
              Neem contact op met Energiek Ondernemen
            </Link>
          )}
        </div>
      )}
      {a.signaal === "let-op" && coachNaam && (
        <p className="mt-5 text-sm text-ink-soft">
          Blijft het schuren? Je kunt altijd{" "}
          <Link href="/portal/coach" className="font-semibold text-brand-700 underline">
            contact opnemen met {coachVoornaam}
          </Link>
          .
        </p>
      )}
      <p className="mt-5 text-xs text-ink-soft">
        {a.bron === "ai"
          ? "Deze terugkoppeling is geschreven door de digitale coach (AI). Je eigen coach leest hem niet automatisch mee."
          : "Deze terugkoppeling is gemaakt op basis van je cijfers en je doelen. Zet de digitale coach aan voor een persoonlijke terugkoppeling."}
      </p>
    </Card>
  );
}
