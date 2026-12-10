"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { drieluikKolommen, perspectieven, smarti, type Perspectief } from "@/lib/instruments/verdieping";
import { Logo, LogoMarkPath } from "@/components/logo";

const hasLogo = process.env.NEXT_PUBLIC_LOGO === "1";
import { site } from "@/lib/site";
import s from "./profiel-site.module.css";
import type { ProfielSiteData } from "./types";

type SetStatus = (id: string, status: "open" | "bezig" | "klaar") => Promise<void>;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const kleuren = ["var(--geel)", "var(--rood)", "var(--steen)", "var(--abrikoos)"];
/** Achtergrond uit de huisstijl met een leesbare tekstkleur erbij. */
const kleur = (i: number) => ({ background: kleuren[i % 4], color: i % 4 === 1 || i % 4 === 2 ? "#fff" : "var(--donker)" });

function Empty({ text, href, cta, readOnly }: { text: string; href: string; cta: string; readOnly: boolean }) {
  return (
    <div className={s.empty}>
      <span>{readOnly ? "Nog niet ingevuld." : text}</span>
      {!readOnly && (
        <Link href={href} className={cx(s.btn, s.btnDark)}>
          {cta} →
        </Link>
      )}
    </div>
  );
}

/** Klein label bij teksten die de digitale coach schreef. */
function AiNoot({ naam, style }: { naam: string; style?: CSSProperties }) {
  return (
    <p className={s.aiNoot} style={style}>
      ✨ Persoonlijk geschreven met {naam}
    </p>
  );
}

function Section({ id, num, title, className, children, intro }: { id: string; num: string; title: ReactNode; className?: string; children: ReactNode; intro?: ReactNode }) {
  return (
    <section id={id} className={cx(s.band, s.pdfPage, className)}>
      <div className={s.wrap}>
        <p className={s.num}>{num}</p>
        <h2 className={s.h2}>{title}</h2>
        {intro && <p className={cx(s.lead, s.muted)} style={{ marginTop: 12 }}>{intro}</p>}
        <div style={{ marginTop: 32 }}>{children}</div>
      </div>
    </section>
  );
}

// ---------- Hero ----------
/**
 * Het kompas van de ondernemer: een kompasroos in de kleuren van Energiek Ondernemen met het beeldmerk
 * in het midden, de kernwaarden op de windrichtingen en het eigen motto eronder.
 */
function KompasKaart({ waarden, motto }: { waarden: string[]; motto: string }) {
  const C = 150;
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const ster = (r1: number, r2: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 4) * i - Math.PI / 2;
      const r = i % 2 === 0 ? r1 : r2;
      return `${C + Math.cos(a) * r},${C + Math.sin(a) * r}`;
    }).join(" ");
  return (
    <figure className={s.kompas}>
      <p className={s.kompasLabel}>Mijn kompas</p>
      <svg viewBox="0 0 300 300" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="kompasGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbbf3c" />
            <stop offset="0.55" stopColor="#ee7203" />
            <stop offset="1" stopColor="#bd3418" />
          </linearGradient>
          <radialGradient id="kompasGloed">
            <stop offset="0" stopColor="#fff4ec" />
            <stop offset="1" stopColor="#ffffff" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r="112" fill="url(#kompasGloed)" stroke="#ece3da" strokeWidth="1.5" />
        <circle cx={C} cy={C} r="112" fill="none" stroke="url(#kompasGrad)" strokeWidth="5" />
        {ticks.map((deg) => {
          const a = (deg * Math.PI) / 180;
          const lang = deg % 45 === 0;
          const r1 = lang ? 96 : 102;
          return (
            <line
              key={deg}
              x1={C + Math.cos(a) * r1}
              y1={C + Math.sin(a) * r1}
              x2={C + Math.cos(a) * 108}
              y2={C + Math.sin(a) * 108}
              stroke={lang ? "#bd3418" : "#d9c9bb"}
              strokeWidth={lang ? 2 : 1}
            />
          );
        })}
        <circle cx={C} cy={C} r="78" fill="none" stroke="#ece3da" strokeDasharray="2 5" />
        <g className={s.kompasRoos}>
          <polygon points={ster(86, 22)} fill="url(#kompasGrad)" opacity="0.95" />
          <polygon points={ster(52, 16)} fill="#fff" opacity="0.55" transform={`rotate(22.5 ${C} ${C})`} />
        </g>
        <circle cx={C} cy={C} r="27" fill="#fff" stroke="#ece3da" />
        {hasLogo ? (
          <image href="/images/logo-mark.png" x={C - 21} y={C - 21} width="42" height="42" />
        ) : (
          <g transform={`translate(${C - 21} ${C - 21}) scale(1.05)`}>
            <LogoMarkPath />
          </g>
        )}
        {["N", "O", "Z", "W"].map((l, i) => {
          const hoek = (Math.PI / 2) * i - Math.PI / 2;
          return (
            <text key={l} x={C + Math.cos(hoek) * 128} y={C + Math.sin(hoek) * 128 + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#bd3418" style={{ fontFamily: "var(--display)" }}>
              {l}
            </text>
          );
        })}
      </svg>
      {waarden.length > 0 && (
        <ul className={s.kompasWaarden} aria-label="Mijn kernwaarden">
          {waarden.map((w) => (
            <li key={w}>{kort(w, 16)}</li>
          ))}
        </ul>
      )}
      <figcaption className={s.kompasMotto}>
        <span aria-hidden className={s.kompasQuote}>“</span>
        {motto}
      </figcaption>
    </figure>
  );
}

function Hero({ d, show }: { d: ProfielSiteData; show: (id: string) => boolean }) {
  const v = d.verhaal;
  const kop1 = v?.kop1 || d.voornaam;
  const kop2 = v?.kop2 || (d.stijl ? `de ${d.stijl.dominant.name.toLowerCase()}` : "ondernemer");
  const kernzin = v?.kernzin || d.stijl?.dominant.tagline || "Mijn persoonlijke profiel, advies en actieplan.";
  const tegel = v?.tegel || "Elke stap telt.";
  // Op het kompas: de kernwaarden, anders de woorden van de badge uit Mijn verhaal.
  const kompasWaarden = (d.kernwaarden?.core.length ? d.kernwaarden.core : (v?.badge ?? "").split(/\s+/)).filter(Boolean).slice(0, 4);
  return (
    <section className={cx(s.band, s.dark, s.pdfCover)} style={{ overflow: "hidden" }}>
      <div className={s.blob} style={{ width: 420, height: 420, right: -80, top: -120, background: "radial-gradient(circle, #ee7203aa, #e2492f55 60%, transparent 70%)" }} />
      <div className={s.blob} style={{ width: 320, height: 320, left: -120, bottom: -140, background: "radial-gradient(circle, #fbbf3c66, transparent 70%)" }} />
      <div className={cx(s.wrap, s.hero)}>
        <div className={s.heroText}>
          {d.pdf && (
            <div style={{ marginBottom: 32 }}>
              <Logo light />
            </div>
          )}
          <span className={s.chipTop}>✦ {d.naam} · Persoonlijk profiel</span>
          <h1 className={s.kop}>
            <span>{kop1}</span>
            <span>{kop2}</span>
          </h1>
          <p className={s.lead} style={{ fontSize: "clamp(18px, 2vw, 23px)", fontWeight: 600 }}>{kernzin}</p>
          <div className={cx(s.row, s.noPrint)} style={{ marginTop: 28 }}>
            {show("verhaal") && <a href="#verhaal" className={cx(s.btn, s.btnFill)}>Mijn verhaal →</a>}
            {show("drieluik") && <a href="#drieluik" className={s.btn}>Mijn drieluik →</a>}
            {show("actieplan") && <a href="#actieplan" className={cx(s.btn, s.btnYellow)}>Mijn actieplan →</a>}
          </div>
        </div>
        <div className={s.heroArt}>
          <KompasKaart waarden={kompasWaarden} motto={tegel} />
          {d.stijl && (
            <div className={s.stijlCard}>
              <p style={{ fontSize: 13, fontWeight: 700, opacity: 0.85, margin: 0 }}>Mijn ondernemersstijl</p>
              <p className={s.disp} style={{ fontSize: 28, margin: "4px 0" }}>{d.stijl.dominant.name}</p>
              <p style={{ fontSize: 14, margin: 0 }}>met een vleugje {d.stijl.secondary}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Levenswiel ----------
function Levenswiel({ d, pdf }: { d: NonNullable<ProfielSiteData["levenswiel"]>; pdf?: boolean }) {
  const [t, setT] = useState(100);
  const n = d.gebieden.length;
  const val = (g: (typeof d.gebieden)[number]) => (t <= 100 ? g.toen + ((g.nu - g.toen) * t) / 100 : g.nu + ((g.straks - g.nu) * (t - 100)) / 100);
  const pt = (i: number, v: number, r = 120) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [200 + Math.cos(a) * (r * v) / 10, 200 + Math.sin(a) * (r * v) / 10];
  };
  const poly = (f: (g: (typeof d.gebieden)[number]) => number) => d.gebieden.map((g, i) => pt(i, f(g)).join(",")).join(" ");
  const fase = t < 50 ? "Toen" : t < 150 ? "Nu" : "Straks";
  return (
    <div className={s.grid2}>
      <div className={s.card} style={{ padding: 12 }}>
        <svg viewBox="-110 -10 620 420" role="img" aria-label={`Levenswiel, ${fase}`}>
          {[2, 4, 6, 8, 10].map((r) => (
            <polygon key={r} points={d.gebieden.map((_, i) => pt(i, r).join(",")).join(" ")} fill="none" stroke="#eadfd3" strokeWidth="1.5" />
          ))}
          {d.gebieden.map((_, i) => {
            const [x, y] = pt(i, 10);
            return <line key={i} x1="200" y1="200" x2={x} y2={y} stroke="#eadfd3" />;
          })}
          <polygon points={poly((g) => g.toen)} fill="none" stroke="var(--donker)" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
          <polygon points={poly((g) => g.straks)} fill="none" stroke="var(--groen)" strokeDasharray="5 4" strokeWidth="2.5" />
          <polygon points={poly(val)} fill="#ee720355" stroke="var(--oranje)" strokeWidth="3" strokeLinejoin="round" />
          {d.gebieden.map((g, i) => {
            const [x, y] = pt(i, 12.6);
            return (
              <text key={g.label} x={x} y={y} textAnchor={x < 190 ? "end" : x > 210 ? "start" : "middle"} dominantBaseline="middle" fontSize="13" fontWeight="700" fill="var(--donker)">
                {g.label}
              </text>
            );
          })}
        </svg>
        <div className={s.row} style={{ justifyContent: "center", gap: 18, fontSize: 14, fontWeight: 600, paddingBottom: 6 }}>
          <span className={s.row} style={{ gap: 6 }}>
            <svg width="26" height="8" aria-hidden><line x1="1" y1="4" x2="25" y2="4" stroke="var(--donker)" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" /></svg> Toen
          </span>
          <span className={s.row} style={{ gap: 6 }}>
            <svg width="26" height="8" aria-hidden><line x1="1" y1="4" x2="25" y2="4" stroke="var(--oranje)" strokeWidth="3" /></svg> {pdf ? "Nu" : fase === "Nu" ? "Nu" : `Schuif: ${fase.toLowerCase()}`}
          </span>
          <span className={s.row} style={{ gap: 6 }}>
            <svg width="26" height="8" aria-hidden><line x1="1" y1="4" x2="25" y2="4" stroke="var(--groen)" strokeDasharray="5 4" strokeWidth="2.5" /></svg> Straks
          </span>
        </div>
      </div>
      <div>
        {pdf ? (
          <div className={s.card}>
            <div className={s.scoreRow} style={{ fontWeight: 700 }}>
              <span>Gebied</span>
              <span style={{ display: "flex", gap: 18 }}><span>Toen</span><span>Nu</span><span>Straks</span></span>
            </div>
            {d.gebieden.map((g) => (
              <div key={g.label} className={s.scoreRow}>
                <span>{g.label}</span>
                <span style={{ display: "flex", gap: 18, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ width: 34, textAlign: "right", opacity: 0.6 }}>{g.toen}</span>
                  <span className={s.disp} style={{ width: 34, textAlign: "right", color: "var(--oranje)" }}>{g.nu}</span>
                  <span style={{ width: 44, textAlign: "right", color: "var(--groen)", fontWeight: 700 }}>{g.straks}</span>
                </span>
              </div>
            ))}
          </div>
        ) : (
        <div className={s.card}>
          <div className={s.row} style={{ justifyContent: "space-between" }}>
            <button className={s.pill} aria-pressed={t === 0} onClick={() => setT(0)}>Toen</button>
            <input className={s.slider} style={{ flex: 1 }} type="range" min={0} max={200} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Van toen via nu naar straks" />
            <button className={s.pill} aria-pressed={t === 200} onClick={() => setT(200)}>Straks</button>
          </div>
          <div className={s.row} style={{ justifyContent: "space-between" }}>
            <button className={s.pill} aria-pressed={t === 100} onClick={() => setT(100)}>Nu</button>
            <span className={s.disp} style={{ fontSize: 22 }}>{fase}</span>
          </div>
          <div>
            {d.gebieden.map((g) => (
              <div key={g.label} className={s.scoreRow}>
                <span>{g.label}</span>
                <span className={s.disp} style={{ color: "var(--oranje)" }}>{val(g).toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
        )}
        {d.volgendeStap && <p style={{ marginTop: 20, fontWeight: 700 }}>Mijn volgende stap: {d.volgendeStap}</p>}
      </div>
    </div>
  );
}

// ---------- Ikigai ----------
/** Kort een woord in zodat het in het diagram past. */
const kort = (w: string, n: number) => (w.length > n ? `${w.slice(0, n - 1).trimEnd()}…` : w);
const ikigaiPos: Record<string, { x: number; y: number; circle?: { cx: number; cy: number; color: string; text: string } }> = {
  waarden: { x: 200, y: 62, circle: { cx: 200, cy: 128, color: "#fbbf3c", text: "#fbbf3c" } },
  talenten: { x: 66, y: 200, circle: { cx: 128, cy: 200, color: "#f6913a", text: "#f9a862" } },
  energie: { x: 334, y: 200, circle: { cx: 272, cy: 200, color: "#dc4d0e", text: "#ff8a6b" } },
  bijdrage: { x: 200, y: 340, circle: { cx: 200, cy: 272, color: "#ffd98a", text: "#ffd98a" } },
  kracht: { x: 146, y: 146 },
  passie: { x: 254, y: 146 },
  rol: { x: 146, y: 258 },
  ambitie: { x: 254, y: 258 },
};

function Ikigai({ d, pdf }: { d: NonNullable<ProfielSiteData["ikigai"]>; pdf?: boolean }) {
  const keys = Object.keys(ikigaiPos).filter((k) => d.delen[k as keyof typeof d.delen]?.tekst);
  const [sel, setSel] = useState(keys[0] ?? "kern");
  const deel = sel === "kern" ? { tekst: d.impact, woorden: d.kern } : d.delen[sel as keyof typeof d.delen];
  const label = sel === "kern" ? "Leiderschapsimpact" : d.labels[sel];
  return (
    <div className={s.grid2}>
      <svg viewBox="0 0 400 400" role="img" aria-label="Leiderschap-ikigai">
        {Object.entries(ikigaiPos).map(([k, p]) =>
          p.circle ? <circle key={k} className={s.breathe} cx={p.circle.cx} cy={p.circle.cy} r="104" fill={p.circle.color} fillOpacity="0.16" stroke={p.circle.color} strokeWidth="3" /> : null,
        )}
        {Object.entries(ikigaiPos).map(([k, p]) => {
          const woorden = d.delen[k as keyof typeof d.delen]?.woorden.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 2) ?? [];
          return (
            <g key={k} onClick={() => setSel(k)} style={{ cursor: "pointer" }}>
              <text x={p.x} y={p.y} textAnchor="middle" fontSize={p.circle ? 14 : 13} fontWeight="800" fill={sel === k ? "#fff" : p.circle?.text ?? "#fff"} textDecoration={sel === k ? "underline" : undefined} style={{ fontFamily: "var(--display)" }}>
                {d.labels[k]}
              </text>
              {woorden.map((w, i) => (
                <text key={w} x={p.x} y={p.y + 15 + i * 13} textAnchor="middle" fontSize="11" fill="#fff" opacity="0.8">
                  {kort(w, p.circle ? 15 : 13)}
                </text>
              ))}
            </g>
          );
        })}
        <g onClick={() => setSel("kern")} style={{ cursor: "pointer" }}>
          {(() => {
            const kern = kort(d.kern || "Impact", 22);
            const w = Math.min(176, kern.length * 6.6 + 30);
            return (
              <>
                <rect x={200 - w / 2} y="184" width={w} height="34" rx="17" fill="var(--rood)" stroke="#fff" strokeWidth="2" />
                <text x="200" y="205" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--display)" }}>
                  {kern}
                </text>
              </>
            );
          })()}
        </g>
      </svg>
      {pdf ? (
        <div style={{ display: "grid", gap: 12 }}>
          {[...keys, "kern"].map((k) => {
            const x = k === "kern" ? { tekst: d.impact, woorden: d.kern } : d.delen[k as keyof typeof d.delen];
            if (!x?.tekst && !x?.woorden) return null;
            return (
              <div key={k} className={s.card} style={{ padding: 16, gap: 6 }}>
                <p className={s.disp} style={{ fontSize: 16, margin: 0, color: "var(--donker)" }}>{k === "kern" ? "Leiderschapsimpact" : d.labels[k]}</p>
                {x.tekst && <p style={{ margin: 0, fontSize: 14 }}>{x.tekst}</p>}
              </div>
            );
          })}
        </div>
      ) : (
      <div>
        <div className={s.row}>
          {[...keys, "kern"].map((k) => (
            <button key={k} className={s.pill} aria-pressed={sel === k} onClick={() => setSel(k)}>
              {k === "kern" ? "Kern" : d.labels[k]}
            </button>
          ))}
        </div>
        <div className={s.card} style={{ marginTop: 20 }}>
          <p className={s.disp} style={{ fontSize: 24, margin: 0 }}>{label}</p>
          <p style={{ margin: 0 }}>{deel?.tekst || "Nog niet ingevuld."}</p>
          <div className={s.row}>
            {(deel?.woorden ?? "").split(",").map((w) => w.trim()).filter(Boolean).map((w) => (
              <span key={w} className={s.tag} style={{ background: "var(--geel)" }}>{w}</span>
            ))}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

// ---------- Drieluik ----------
function Drieluik({ d, pdf }: { d: NonNullable<ProfielSiteData["drieluik"]>; pdf?: boolean }) {
  const heeftPrive = drieluikKolommen.some((k) => d.prive[k.key].tekst);
  const [mode, setMode] = useState<"zakelijk" | "prive">("zakelijk");
  if (pdf) {
    return (
      <div style={{ display: "grid", gap: 28 }}>
        {(heeftPrive ? (["zakelijk", "prive"] as const) : (["zakelijk"] as const)).map((m) => (
          <div key={m}>
            {heeftPrive && <p className={s.disp} style={{ fontSize: 18, margin: "0 0 12px" }}>{m === "zakelijk" ? "Zakelijk" : "Privé"}</p>}
            <div className={s.grid3}>
              {drieluikKolommen.map((k, i) => (
                <div key={k.key} className={s.card}>
                  <span className={s.tag} style={{ ...kleur(i), alignSelf: "flex-start" }}>{k.label}</span>
                  {d[m][k.key].beelden && <p style={{ margin: 0, fontSize: 14, fontWeight: 700, opacity: 0.7 }}>{d[m][k.key].beelden}</p>}
                  <p style={{ margin: 0 }}>{d[m][k.key].tekst || "Nog niet ingevuld."}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      {heeftPrive && (
        <div className={cx(s.row, s.noPrint)} style={{ marginBottom: 24 }}>
          <button className={s.pill} aria-pressed={mode === "zakelijk"} onClick={() => setMode("zakelijk")}>Zakelijk</button>
          <button className={s.pill} aria-pressed={mode === "prive"} onClick={() => setMode("prive")}>Privé</button>
        </div>
      )}
      <div className={s.grid3}>
        {drieluikKolommen.map((k, i) => {
          const vak = d[mode][k.key];
          return (
            <div key={k.key} className={s.card}>
              <span className={s.tag} style={{ ...kleur(i), alignSelf: "flex-start" }}>{k.label}</span>
              {vak.beelden && <p style={{ margin: 0, fontSize: 14, fontWeight: 700, opacity: 0.7 }}>{vak.beelden}</p>}
              <p style={{ margin: 0 }}>{vak.tekst || "Nog niet ingevuld."}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---------- Actieplan ----------
function Actieplan({ d, setStatus }: { d: ProfielSiteData; setStatus: SetStatus }) {
  const doelen = d.doelen!;
  const actief = perspectieven.filter((p) => doelen[p.key].titel);
  const [goal, setGoal] = useState<Perspectief>(actief[0]?.key ?? "persoon");
  const [, start] = useTransition();
  const [acties, setOptimistic] = useOptimistic(d.doelActies, (state, { key, done }: { key: string; done: boolean }) => ({
    ...state,
    [key]: { ...state[key], status: done ? ("klaar" as const) : ("open" as const) },
  }));
  const list = actief.flatMap((p) => [0, 1, 2].map((i) => ({ p, key: `doel:${p.key}:${i}` }))).filter((x) => acties[x.key]);
  const gedaan = list.filter((x) => acties[x.key].status === "klaar").length;
  const doel = doelen[goal];
  const toggle = (key: string, done: boolean) =>
    start(async () => {
      setOptimistic({ key, done });
      await setStatus(acties[key].id, done ? "klaar" : "open");
    });

  return (
    <>
      <div className={cx(s.row, s.noPrint)}>
        {actief.map((p, i) => (
          <button key={p.key} className={s.pill} aria-pressed={goal === p.key} onClick={() => setGoal(p.key)}>
            {i + 1}. {doelen[p.key].titel.slice(0, 28)}
          </button>
        ))}
      </div>
      <div className={s.grid2} style={{ marginTop: 28, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 14 }}>
          <div className={s.tier} style={{ background: "var(--donker)", color: "#fff", width: "72%", margin: "0 auto" }}>
            <strong className={s.disp} style={{ fontSize: 15 }}>Over 3 jaar</strong>
            <p style={{ margin: "4px 0 0" }}>{doel.over3jaar || "–"}</p>
          </div>
          <div className={s.tier} style={{ width: "86%", margin: "0 auto" }}>
            <strong className={s.disp} style={{ fontSize: 15 }}>Over 1 jaar</strong>
            <p style={{ margin: "4px 0 0" }}>{doel.over1jaar || "–"}</p>
          </div>
          <div className={s.tier} style={{ background: "var(--geel)" }}>
            <strong className={s.disp} style={{ fontSize: 15 }}>Dit kwartaal</strong>
            <p style={{ margin: "4px 0 0" }}>{doel.ditKwartaal || "–"}</p>
          </div>
        </div>
        <div className={s.card}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, opacity: 0.7 }}>{perspectieven.find((p) => p.key === goal)?.label}</p>
          <p className={s.disp} style={{ fontSize: 26, margin: 0 }}>{doel.titel}</p>
          {doel.waarom && <p style={{ margin: 0, opacity: 0.75 }}>{doel.waarom}</p>}
          {smarti.filter((x) => doel.smarti[x.key]).map((x) => (
            <div key={x.key} style={{ display: "flex", gap: 10 }}>
              <span className={s.smartiDot}>{x.letter}</span>
              <div>
                <strong style={{ fontSize: 15 }}>{x.label}</strong>
                <p style={{ margin: 0, fontSize: 15 }}>{doel.smarti[x.key]}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {list.length > 0 && (
        <div className={cx(s.dark, s.pdfKeep)} style={{ borderRadius: 24, padding: "clamp(20px, 3vw, 32px)", marginTop: 40 }}>
          <div className={s.row} style={{ justifyContent: "space-between" }}>
            <h3 className={s.disp} style={{ fontSize: 24, margin: 0 }}>Dit kwartaal afvinken</h3>
            <span className={s.disp} style={{ color: "var(--geel)", fontSize: 15 }}>{gedaan} van {list.length} gedaan</span>
          </div>
          <div className={s.progress} style={{ margin: "16px 0 20px" }}>
            <div style={{ width: `${(gedaan / list.length) * 100}%` }} />
          </div>
          <div className={s.grid3}>
            {actief.map((p, n) => (
              <div key={p.key} style={{ border: "2px solid rgba(255,255,255,.18)", borderRadius: 16, padding: 16 }}>
                <p className={s.disp} style={{ color: "var(--geel)", fontSize: 15, margin: "0 0 6px" }}>{n + 1}. {doelen[p.key].titel}</p>
                {[0, 1, 2].map((i) => {
                  const a = acties[`doel:${p.key}:${i}`];
                  if (!a) return null;
                  const done = a.status === "klaar";
                  return (
                    <label key={i} className={s.todo}>
                      <input type="checkbox" checked={done} disabled={d.readOnly} onChange={(e) => toggle(`doel:${p.key}:${i}`, e.target.checked)} />
                      <span className={done ? s.todoDone : undefined}>{a.title}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ---------- Pagina ----------
export function ProfielSite({ d, setStatus }: { d: ProfielSiteData; setStatus: SetStatus }) {
  const ro = d.readOnly;
  // Via een gedeelde link tonen we alleen onderdelen die zijn ingevuld.
  const filled: Record<string, boolean> = {
    verhaal: !!(d.verhaal && (d.verhaal.verleden || d.verhaal.nu || d.verhaal.toekomst)),
    stijl: !!d.stijl,
    levenswiel: !!d.levenswiel,
    quickscan: !!d.quickscan,
    kernwaarden: !!d.kernwaarden?.core.length,
    ikigai: !!d.ikigai,
    drieluik: !!d.drieluik,
    actieplan: !!(d.doelen && perspectieven.some((p) => d.doelen![p.key].titel)),
    bedrijf: !!d.bedrijf,
    feedback: !!d.feedback && d.feedback.vergelijking.length > 0,
    plan: !!d.plan,
    coachadvies: !!d.coachAdvies,
  };
  const show = (id: string) => !d.shared || filled[id];
  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  const inzichten = d.ai?.inzichten.length ? d.ai.inzichten : d.inzichten;
  return (
    <div className={cx(s.site, d.pdf && s.pdf)}>
      <Hero d={d} show={show} />

      {show("verhaal") && (
        <Section id="verhaal" num={num()} title="Mijn verhaal">
          {d.verhaal && (d.verhaal.verleden || d.verhaal.nu || d.verhaal.toekomst) ? (
            <div className={s.grid3}>
              {[
                ["Waar ik vandaan kom", d.verhaal.verleden],
                ["Waar ik nu sta", d.verhaal.nu],
                ["Waar ik naartoe wil", d.verhaal.toekomst],
              ].map(([t, body], i) =>
                body ? (
                  <div key={t}>
                    <p className={s.disp} style={{ fontSize: 18, color: ["var(--oranje)", "var(--rood)", "var(--steen)"][i], margin: "0 0 8px" }}>{t}</p>
                    <p style={{ margin: 0 }}>{body}</p>
                  </div>
                ) : null,
              )}
            </div>
          ) : (
            <Empty readOnly={ro} text="Schrijf je verhaal in een paar alinea's. De digitale coach kan je helpen met een eerste versie." href="/portal/verhaal" cta="Schrijf mijn verhaal" />
          )}
        </Section>
      )}

      {show("bedrijf") && (
        <Section id="bedrijf" num={num()} title="Mijn bedrijf en mijn ambitie" className={s.white}>
          {d.bedrijf ? (
            <div className={s.grid2} style={{ alignItems: "start" }}>
              <dl className={s.facts}>
                {[
                  ["Bedrijf", d.bedrijf.naam],
                  ["Branche", d.bedrijf.sector],
                  ["Ondernemer sinds", d.bedrijf.jaren ? `${d.bedrijf.jaren} jaar` : ""],
                  ["Medewerkers", d.bedrijf.medewerkers],
                  ["Fase", d.bedrijf.fase],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
              {d.bedrijf.ambitie && (
                <div className={s.card} style={{ background: "var(--geel)" }}>
                  <p className={s.disp} style={{ fontSize: 15, margin: 0 }}>Waar ik over drie jaar wil staan</p>
                  <p className={s.lead} style={{ margin: 0, fontWeight: 600 }}>{d.bedrijf.ambitie}</p>
                </div>
              )}
            </div>
          ) : (
            <Empty readOnly={ro} text="Vertel iets over jezelf en je bedrijf in de intake." href="/portal/intake" cta="Naar de intake" />
          )}
        </Section>
      )}

      {show("stijl") && (
        <Section id="stijl" num={num()} title="Mijn ondernemersstijl" className={s.white} intro={d.stijl?.respondents ? `Mijn eigen beeld, met als streepje het gemiddelde van ${d.stijl.respondents} mensen om mij heen.` : undefined}>
          {d.stijl && d.ai?.portret && (
            <div className={s.portret}>
              {d.ai.portret.split(/\n\s*\n/).map((alinea, i) => (
                <p key={i} className={i === 0 ? s.lead : undefined} style={i === 0 ? { fontWeight: 600, margin: 0 } : { margin: 0 }}>{alinea}</p>
              ))}
              <AiNoot naam={d.ai.naam} />
            </div>
          )}
          {d.stijl ? (
            <div className={s.grid2} style={{ alignItems: "start" }}>
              <div style={{ display: "grid", gap: 20 }}>
                {d.stijl.bars.map((b) => (
                  <div key={b.key}>
                    <div className={s.scoreRow}>
                      <span className={s.disp} style={{ fontSize: 16 }}>{b.name}</span>
                      <span>{b.self}</span>
                    </div>
                    <div className={s.bar}>
                      <div className={s.barFill} style={{ width: `${b.self}%`, background: b.color }} />
                      {b.others !== null && <div className={s.marker} style={{ left: `calc(${b.others}% - 2px)` }} title={`Anderen: ${b.others}`} />}
                    </div>
                  </div>
                ))}
              </div>
              <div className={s.card}>
                <p className={s.disp} style={{ fontSize: 26, margin: 0 }}>{d.stijl.dominant.name}</p>
                <p style={{ margin: 0, fontWeight: 600 }}>{d.stijl.dominant.tagline}</p>
                <p style={{ margin: "6px 0 0", fontWeight: 700 }}>Mijn kracht</p>
                <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc" }}>{(d.ai?.kracht.length ? d.ai.kracht : d.stijl.dominant.strengths).map((x) => <li key={x}>{x}</li>)}</ul>
                <p style={{ margin: "6px 0 0", fontWeight: 700 }}>Waar ik op let</p>
                <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc" }}>{(d.ai?.letOp.length ? d.ai.letOp : d.stijl.dominant.pitfalls).map((x) => <li key={x}>{x}</li>)}</ul>
                {d.ai && !d.ai.portret && (d.ai.kracht.length > 0 || d.ai.letOp.length > 0) && <AiNoot naam={d.ai.naam} style={{ margin: 0 }} />}
              </div>
            </div>
          ) : (
            <Empty readOnly={ro} text="Vul de vragenlijst Ondernemersstijl in." href="/portal/profiel" cta="Naar de vragenlijst" />
          )}
        </Section>
      )}

      {show("feedback") && (
        <Section
          id="feedback"
          num={num()}
          title={<>Hoe anderen mij <span style={{ color: "var(--oranje)" }}>zien</span></>}
          intro={
            d.feedback && d.feedback.vergelijking.length
              ? `360° feedback van ${d.feedback.respondents} mensen uit mijn omgeving, naast mijn eigen beeld.`
              : "360° feedback: mensen om mij heen vullen dezelfde vragen over mij in."
          }
        >
          {d.feedback && d.feedback.vergelijking.length ? (
            <>
              <div className={s.grid2} style={{ alignItems: "start" }}>
                <div style={{ display: "grid", gap: 18 }}>
                  <div className={s.row} style={{ gap: 18, fontSize: 14, fontWeight: 700 }}>
                    <span className={s.row} style={{ gap: 6 }}><span className={s.legend} style={{ background: "var(--donker)" }} /> Ik</span>
                    <span className={s.row} style={{ gap: 6 }}><span className={s.legend} style={{ background: "var(--oranje)" }} /> Anderen</span>
                  </div>
                  {d.feedback.vergelijking.map((b) => (
                    <div key={b.name}>
                      <div className={s.scoreRow}>
                        <span className={s.disp} style={{ fontSize: 16 }}>{b.name}</span>
                        <span style={{ fontSize: 14 }}>
                          {b.self} · {b.others}
                          {Math.abs(b.diff) >= 10 && <strong style={{ marginLeft: 8 }}>{b.diff > 0 ? "▲" : "▼"} {Math.abs(b.diff)}</strong>}
                        </span>
                      </div>
                      <div className={s.duo}>
                        <div style={{ width: `${b.self}%`, background: "var(--donker)" }} />
                        <div style={{ width: `${b.others}%`, background: "var(--oranje)" }} />
                      </div>
                    </div>
                  ))}
                </div>
                {d.feedback.spiegel && (
                  <div className={s.card}>
                    <p className={s.disp} style={{ fontSize: 15, margin: 0, color: "var(--oranje)" }}>De spiegel</p>
                    <p className={s.lead} style={{ margin: 0, fontWeight: 600 }}>{d.feedback.spiegel}</p>
                    <p style={{ margin: 0, fontSize: 15, opacity: 0.8 }}>
                      Verschillen zijn geen oordeel. Ze zijn een mooie aanleiding voor een gesprek met mijn feedbackgevers en mijn coach.
                    </p>
                  </div>
                )}
              </div>
              {(d.feedback.waardering.length > 0 || d.feedback.groei.length > 0) && (
                <div className={s.grid2} style={{ alignItems: "start", marginTop: 40 }}>
                  {[
                    ["Wat anderen in mij waarderen", d.feedback.waardering, "var(--groen)"],
                    ["Wat ik volgens anderen meer of anders kan doen", d.feedback.groei, "var(--geel)"],
                  ].map(([title, list, color]) =>
                    (list as string[]).length ? (
                      <div key={title as string}>
                        <p className={s.disp} style={{ fontSize: 17, margin: "0 0 12px" }}>{title as string}</p>
                        <div style={{ display: "grid", gap: 12 }}>
                          {(list as string[]).map((q) => (
                            <blockquote key={q} className={s.bubble} style={{ borderLeftColor: color as string }}>
                              “{q}”
                            </blockquote>
                          ))}
                        </div>
                      </div>
                    ) : null,
                  )}
                </div>
              )}
            </>
          ) : d.feedback ? (
            ro ? (
              <div className={s.empty}><span>Nog niet genoeg reacties.</span></div>
            ) : (
              <div className={s.empty}>
                <span>
                  {d.feedback.respondents} van minimaal {d.feedback.min} reacties binnen
                  {d.feedback.invited ? ` (${d.feedback.invited} uitgenodigd)` : ""}. Vanaf {d.feedback.min} reacties zie je hier hoe anderen je zien.
                </span>
                <Link href="/portal/feedback" className={cx(s.btn, s.btnDark)}>{d.feedback.invited ? "Bekijk de uitnodigingen" : "Mensen uitnodigen"} →</Link>
              </div>
            )
          ) : (
            <Empty readOnly={ro} text="Vul eerst je Ondernemersstijl in en nodig daarna drie mensen uit." href="/portal/profiel" cta="Naar de vragenlijst" />
          )}
        </Section>
      )}

      {show("levenswiel") && (
        <Section id="levenswiel" num={num()} title={<>Mijn levenswiel <span style={{ color: "#fff" }}>in beweging</span></>} className={s.teal} intro={d.pdf ? "Toen (grijze stippellijn), nu (oranje vlak) en straks (groene stippellijn)." : "Toen (grijze stippellijn), nu (oranje vlak) en straks (groene stippellijn). Schuif van toen via nu naar straks."}>
          {d.levenswiel ? <Levenswiel d={d.levenswiel} pdf={d.pdf} /> : <Empty readOnly={ro} text="Vul je levenswiel in: toen, nu en straks." href="/portal/levenswiel" cta="Naar het levenswiel" />}
        </Section>
      )}

      {show("quickscan") && (
        <Section id="quickscan" num={num()} title="Hoe ik ervoor sta" intro="Uit de QuickScan: balans, geld, energie en grip.">
          {d.quickscan ? (
            <div className={s.grid3} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              {d.quickscan.map((q) => (
                <div key={q.key} className={s.card}>
                  <span className={s.signal} style={{ alignSelf: "flex-start", background: q.signal === "groen" ? "#7ddc9f" : q.signal === "oranje" ? "var(--geel)" : "#ff8a75" }}>{q.label}</span>
                  <p className={s.disp} style={{ fontSize: 44, margin: 0 }}>{q.score}</p>
                  <p style={{ margin: 0, fontWeight: 700 }}>{q.name}</p>
                </div>
              ))}
            </div>
          ) : (
            <Empty readOnly={ro} text="Doe de QuickScan om te zien waar je staat." href="/portal/quickscan" cta="Naar de QuickScan" />
          )}
        </Section>
      )}

      {show("kernwaarden") && (
        <Section id="kernwaarden" num={num()} title="Mijn kernwaarden" className={s.white}>
          {d.kernwaarden?.core.length ? (
            <>
              <div className={s.row} style={{ gap: 16 }}>
                {d.kernwaarden.core.map((v, i) =>
                  i < 4 ? (
                    <span key={v} className={s.valueBig} style={kleur(i)}>{v}</span>
                  ) : (
                    <span key={v} className={s.tag}>{v}</span>
                  ),
                )}
                {d.kernwaarden.overig.slice(0, 6).map((v) => (
                  <span key={v} className={s.tag} style={{ opacity: 0.6 }}>{v}</span>
                ))}
              </div>
              {d.kernwaarden.kompas && <p className={s.lead} style={{ marginTop: 28, fontWeight: 600 }}>{d.kernwaarden.kompas}</p>}
              {d.kernwaarden.betekenis.length > 0 && (
                <div className={s.grid3} style={{ marginTop: 36 }}>
                  {d.kernwaarden.betekenis.map((m, i) => (
                    <div key={m.waarde} className={s.card} style={{ "--accent": kleuren[i % 4] } as React.CSSProperties}>
                      <p className={s.disp} style={{ fontSize: 20, margin: 0 }}>{m.waarde}</p>
                      {m.betekenis && <p style={{ margin: 0 }}>{m.betekenis}</p>}
                      {m.gedrag && (
                        <p style={{ margin: 0, fontSize: 15, opacity: 0.8 }}>
                          <strong>Zo merk je het:</strong> {m.gedrag}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 36 }}>
                <p className={s.disp} style={{ fontSize: 15, margin: "0 0 12px" }}>Waar mijn waarden liggen</p>
                <div className={s.grid3} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
                  {d.kernwaarden.balans.map((b) => (
                    <div key={b.name} className={s.balans}>
                      <span className={s.disp} style={{ fontSize: 28 }}>{b.count}</span>
                      <span>
                        <strong style={{ display: "block" }}>{b.name}</strong>
                        <span style={{ fontSize: 14, opacity: 0.75 }}>{b.text}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <Empty readOnly={ro} text="Ontdek je kernwaarden en schrijf je persoonlijk kompas." href="/portal/kernwaarden" cta="Naar kernwaarden" />
          )}
        </Section>
      )}

      {show("ikigai") && (
        <Section id="ikigai" num={num()} title={<>Mijn leiderschap <span style={{ color: "var(--geel)" }}>ikigai</span></>} className={s.dark} intro={d.pdf ? "Waar mijn waarden, talenten, energie en bijdrage samenkomen." : "Tik op een onderdeel."}>
          {d.ikigai ? <Ikigai d={d.ikigai} pdf={d.pdf} /> : <Empty readOnly={ro} text="Breng je waarden, talenten, energie en bijdrage samen." href="/portal/ikigai" cta="Naar de ikigai" />}
        </Section>
      )}

      {show("drieluik") && (
        <Section id="drieluik" num={num()} title="Mijn drieluik" intro="Verleden, heden en toekomst.">
          {d.drieluik ? <Drieluik d={d.drieluik} pdf={d.pdf} /> : <Empty readOnly={ro} text="Maak je drieluik: verleden, heden en toekomst." href="/portal/drieluik" cta="Naar het drieluik" />}
        </Section>
      )}

      {show("plan") && (
        <Section id="plan" num={num()} title="Mijn ondernemersplan" className={s.dark} intro="Mijn Persoonlijk Ondernemers Plan: van wat mij drijft naar wat ik ga doen.">
          {d.plan ? (
            <div className={s.grid3}>
              {d.plan.map((p, i) => (
                <div key={p.key} className={s.card} style={{ "--accent": kleuren[i % 4] } as React.CSSProperties}>
                  <span className={s.tag} style={{ ...kleur(i % 4), alignSelf: "flex-start" }}>{p.title}</span>
                  <p style={{ margin: 0, fontSize: 14, opacity: 0.7 }}>{p.question}</p>
                  {p.key === "acties" ? (
                    <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc" }}>
                      {p.text.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).map((l) => <li key={l}>{l}</li>)}
                    </ul>
                  ) : (
                    <p style={{ margin: 0, whiteSpace: "pre-line" }}>{p.text}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Empty readOnly={ro} text="Werk je Persoonlijk Ondernemers Plan uit in zes onderdelen." href="/portal/plan" cta="Naar het ondernemersplan" />
          )}
        </Section>
      )}

      {show("actieplan") && (
        <Section id="actieplan" num={num()} title="Mijn actieplan" className={s.white} intro="Eén doel per perspectief, uitgewerkt met de SMARTI-planningspiramide.">
          {d.doelen && perspectieven.some((p) => d.doelen![p.key].titel) ? (
            <Actieplan d={d} setStatus={setStatus} />
          ) : (
            <Empty readOnly={ro} text="Zet je doelen om in een plan voor dit kwartaal." href="/portal/doelen" cta="Naar doelen" />
          )}
        </Section>
      )}

      {(d.coachAdvies || (!ro && !d.shared && !d.pdf)) && (
        <Section
          id="coachadvies"
          num={num()}
          title={<>Advies van <span style={{ color: "#fff" }}>mijn coach</span></>}
          className={s.teal}
          intro={d.coachAdvies ? `In de woorden van ${d.coachAdvies.author}.` : undefined}
        >
          {d.coachAdvies ? (
            <>
              <div className={s.grid2} style={{ alignItems: "start" }}>
                {d.coachAdvies.boodschap && (
                  <div className={s.card}>
                    <p className={s.lead} style={{ margin: 0, whiteSpace: "pre-line", fontWeight: 600 }}>{d.coachAdvies.boodschap}</p>
                    <p className={s.disp} style={{ fontSize: 15, margin: 0 }}>{d.coachAdvies.author}</p>
                  </div>
                )}
                {d.coachAdvies.kracht && (
                  <div className={s.card} style={{ background: "var(--geel)" }}>
                    <p className={s.disp} style={{ fontSize: 15, margin: 0 }}>Wat ik in je zie</p>
                    <p style={{ margin: 0, whiteSpace: "pre-line" }}>{d.coachAdvies.kracht}</p>
                  </div>
                )}
              </div>
              {d.coachAdvies.adviezen.length > 0 && (
                <div className={s.grid3} style={{ marginTop: 32 }}>
                  {d.coachAdvies.adviezen.map((a, i) => (
                    <div key={i} className={s.card}>
                      <span className={s.tag} style={{ ...kleur(i), alignSelf: "flex-start" }}>Advies {i + 1}</span>
                      <p className={s.disp} style={{ fontSize: 20, margin: 0 }}>{a.titel}</p>
                      {a.tekst && <p style={{ margin: 0, whiteSpace: "pre-line" }}>{a.tekst}</p>}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className={s.empty}>
              <span>
                {d.coachName ? `${d.coachName} schrijft` : "Je coach schrijft"} hier persoonlijk advies voor je, meestal na jullie gesprek over je analyse.
              </span>
              <Link href="/portal/coach" className={cx(s.btn, s.btnDark)}>Naar mijn coach →</Link>
            </div>
          )}
        </Section>
      )}

      {d.advies.length > 0 && (
        <Section id="advies" num={num()} title="Advies voor mij" intro="Uit de totaalanalyse van Energiek Ondernemen: hier zit voor mij nu de meeste winst.">
          {inzichten.length > 0 && (
            <div className={s.grid2} style={{ alignItems: "start", marginBottom: d.ai?.inzichten.length ? 12 : 36 }}>
              {inzichten.map((x) => (
                <div key={x.title} className={s.insight}>
                  <p className={s.disp} style={{ fontSize: 16, margin: 0 }}>{x.title}</p>
                  <p style={{ margin: "6px 0 0" }}>{x.text}</p>
                </div>
              ))}
            </div>
          )}
          {d.ai && d.ai.inzichten.length > 0 && <AiNoot naam={d.ai.naam} style={{ marginBottom: 28 }} />}
          <div className={s.grid3}>
            {d.advies.map((a, i) => (
              <div key={a.title} className={s.card}>
                <span className={s.tag} style={{ ...kleur(i), alignSelf: "flex-start" }}>Advies {i + 1}</span>
                <p className={s.disp} style={{ fontSize: 20, margin: 0 }}>{a.title}</p>
                <p style={{ margin: 0, fontSize: 15, opacity: 0.8 }}>{a.why}</p>
                <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc", fontSize: 15 }}>{a.steps.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
          {!ro && (
            <div className={s.noPrint} style={{ marginTop: 28 }}>
              <Link href="/portal/rapport" className={cx(s.btn, s.btnDark)}>Volledig advies en rapport →</Link>
            </div>
          )}
        </Section>
      )}

      <section id="route" className={cx(s.band, s.dark, s.pdfPage)}>
        <div className={s.wrap}>
          <p className={s.num}>Energiek Ondernemen</p>
          <h2 className={s.h2}>Mijn route</h2>
          <p className={cx(s.lead, s.muted)} style={{ marginTop: 12 }}>
            Dit profiel is het resultaat van de aanpak van Energiek Ondernemen: in drie fasen van inzicht naar actie
            {d.coachName ? `, samen met mijn coach ${d.coachName}` : ", met een ervaren ondernemerscoach"}.
          </p>
          <div className={s.grid3} style={{ marginTop: 32 }}>
            {d.route.map((ph, i) => {
              const klaar = ph.steps.filter((x) => x.done).length;
              return (
                <div key={ph.title} className={s.card}>
                  <div className={s.row} style={{ justifyContent: "space-between" }}>
                    <span className={s.tag} style={{ ...kleur(i) }}>Fase {i + 1}</span>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{klaar === ph.steps.length ? "✓ Afgerond" : `${klaar} van ${ph.steps.length}`}</span>
                  </div>
                  <p className={s.disp} style={{ fontSize: 22, margin: 0 }}>{ph.title}</p>
                  <ul className={s.steps}>
                    {ph.steps.map((x) => (
                      <li key={x.title} data-done={x.done || undefined}>{x.title}</li>
                    ))}
                  </ul>
                  <p style={{ margin: 0, fontSize: 14, opacity: 0.75 }}>{ph.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {d.verhaal?.les && (
        <section className={cx(s.band, s.yellow, s.pdfPage)}>
          <div className={s.wrap} style={{ maxWidth: 980 }}>
            <p className={s.quote}>“{d.verhaal.les}”</p>
            <p style={{ fontWeight: 700, marginTop: 16 }}>{d.naam}</p>
          </div>
        </section>
      )}

      {!ro && (
        <section className={cx(s.band, s.orange, s.noPrint)}>
          <div className={cx(s.wrap, s.row)} style={{ justifyContent: "space-between", gap: 32 }}>
            <div style={{ maxWidth: 640 }}>
              <h2 className={s.h2} style={{ color: "#fff" }}>Samen verder</h2>
              <p className={s.lead} style={{ fontWeight: 600 }}>
                Dit profiel groeit mee. Pas je stappen aan wanneer je wilt
                {d.digitaleCoach ? `, praat verder met ${d.digitaleCoach}` : ""}
                {d.coachName ? ` of plan een gesprek met ${d.coachName}` : " of plan een gesprek met je coach"}.
              </p>
            </div>
            <div className={s.row}>
              {d.digitaleCoach && <Link href="/portal/digitale-coach" className={cx(s.btn, s.btnDark)}>Praat met {d.digitaleCoach} →</Link>}
              <Link href="/portal/coach" className={cx(s.btn, s.btnYellow)}>Mijn coach →</Link>
              <a href="/mijn-profiel/pdf?welzijn=1" className={s.btn}>Download als PDF</a>
            </div>
          </div>
        </section>
      )}

      {(d.shared || d.pdf) && (
        <section className={cx(s.band, s.orange, s.pdfPage)}>
          <div className={cx(s.wrap, s.row)} style={{ justifyContent: "space-between", gap: 40, alignItems: "center" }}>
            <div style={{ maxWidth: 660 }}>
              <p className={s.disp} style={{ fontSize: 15, color: "var(--donker)", marginBottom: 10 }}>Energiek Ondernemen</p>
              <h2 className={s.h2} style={{ color: "#fff" }}>Ook zo&apos;n profiel van jezelf?</h2>
              <p className={s.lead} style={{ fontWeight: 600 }}>
                {d.voornaam} maakte dit profiel met de aanpak van Energiek Ondernemen: een landelijk netwerk van
                ondernemerscoaches voor ondernemers die vastlopen, twijfelen of willen bouwen aan een gezond bedrijf
                en een gezond leven.
              </p>
              <p style={{ marginTop: 14 }}>
                Je start met een gratis QuickScan en werkt in je eigen tempo aan je verhaal, je stijl, je waarden en
                een concreet plan, met een coach die met je meekijkt.
              </p>
            </div>
            <div className={s.row} style={{ flexDirection: "column", alignItems: "stretch", gap: 12, minWidth: 260 }}>
              <a href={`${site.url}/contact`} className={cx(s.btn, s.btnDark)}>Kennismaken met een coach →</a>
              <a href={`${site.url}/instrumenten`} className={cx(s.btn, s.btnYellow)}>Zo werkt de aanpak</a>
              <a href={site.url} className={s.btn} style={{ background: "#fff", borderColor: "#fff", color: "var(--donker)" }}>
                {site.url.replace("https://", "")}
              </a>
            </div>
          </div>
        </section>
      )}

      <footer className={cx(s.band, s.dark, s.pdfHide)} style={{ paddingTop: 28, paddingBottom: 28 }}>
        <div className={cx(s.wrap, s.row)} style={{ justifyContent: "space-between", fontSize: 15 }}>
          {d.shared ? (
            <a href={site.url} aria-label="Energiek Ondernemen">
              <Logo light />
            </a>
          ) : (
            <span>{d.naam} · Persoonlijk profiel</span>
          )}
          <span>{d.shared ? `${d.naam} · Persoonlijk profiel` : "Energiek Ondernemen"}</span>
        </div>
      </footer>
    </div>
  );
}
