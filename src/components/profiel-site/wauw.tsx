"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { drieluikKolommen } from "@/lib/instruments/verdieping";
import s from "./profiel-site.module.css";
import type { ProfielSiteData } from "./types";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ---------- Tellen bij in beeld komen ----------
function useInBeeld<T extends Element>(statisch?: boolean) {
  const ref = useRef<T>(null);
  const [zichtbaar, setZichtbaar] = useState(!!statisch);
  useEffect(() => {
    if (statisch || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setZichtbaar(true), io.disconnect()), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [statisch]);
  return [ref, zichtbaar] as const;
}

function Teller({ tot, start, statisch }: { tot: number; start: boolean; statisch?: boolean }) {
  const [n, setN] = useState(statisch ? tot : 0);
  useEffect(() => {
    if (!start || statisch) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setN(tot));
      return () => cancelAnimationFrame(id);
    }
    let id = 0;
    const t0 = performance.now();
    const stap = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setN(Math.round(tot * (1 - Math.pow(1 - p, 3))));
      if (p < 1) id = requestAnimationFrame(stap);
    };
    id = requestAnimationFrame(stap);
    return () => cancelAnimationFrame(id);
  }, [start, tot, statisch]);
  return <>{n}</>;
}

// ---------- Mijlpalen ----------
function Ring({ waarde, totaal, start, statisch }: { waarde: number; totaal: number; start: boolean; statisch?: boolean }) {
  const r = 52;
  const omtrek = 2 * Math.PI * r;
  const deel = totaal ? waarde / totaal : 0;
  return (
    <div className={s.ring}>
      <svg viewBox="0 0 130 130" aria-hidden>
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="12" />
        <circle
          cx="65"
          cy="65"
          r={r}
          fill="none"
          stroke="url(#ringVerloop)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={omtrek}
          strokeDashoffset={start || statisch ? omtrek * (1 - deel) : omtrek}
          transform="rotate(-90 65 65)"
          style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)" }}
        />
        <defs>
          <linearGradient id="ringVerloop" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff3c4" />
            <stop offset="1" stopColor="#fbbf3c" />
          </linearGradient>
        </defs>
      </svg>
      <span className={s.ringGetal}>
        <Teller tot={waarde} start={start} statisch={statisch} />
        <small>/{totaal}</small>
      </span>
    </div>
  );
}

function Medaille({ titel, klaar, i, tekst }: { titel: string; klaar: boolean; i: number; tekst?: string }) {
  return (
    <div className={cx(s.medaille, klaar && s.medailleKlaar)} style={{ "--vertraging": `${0.2 + i * 0.15}s` } as CSSProperties}>
      <svg viewBox="0 0 80 96" aria-hidden>
        <path d="M22 0h14l8 26H30zM44 0h14l-8 26H36z" fill={klaar ? "#dc4d0e" : "rgba(255,255,255,.25)"} />
        <circle cx="40" cy="58" r="32" fill={klaar ? "url(#goud)" : "rgba(255,255,255,.12)"} stroke={klaar ? "#fff3c4" : "rgba(255,255,255,.35)"} strokeWidth="3" />
        <circle cx="40" cy="58" r="23" fill="none" stroke={klaar ? "rgba(146,40,23,.35)" : "rgba(255,255,255,.2)"} strokeWidth="2" strokeDasharray="3 4" />
        {klaar ? (
          <path d="M28 58l8 8 16-17" fill="none" stroke="#7a2a12" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <text x="40" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill="rgba(255,255,255,.6)">{i + 1}</text>
        )}
        <defs>
          <radialGradient id="goud" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff6cf" />
            <stop offset=".55" stopColor="#fbbf3c" />
            <stop offset="1" stopColor="#ee7203" />
          </radialGradient>
        </defs>
      </svg>
      <span>{titel}</span>
      <small>{tekst ?? (klaar ? "Afgerond" : "Onderweg")}</small>
    </div>
  );
}

export function Mijlpalen({ d }: { d: ProfielSiteData }) {
  const m = d.mijlpalen;
  const statisch = !!d.pdf;
  const [ref, inBeeld] = useInBeeld<HTMLElement>(statisch);
  const tegels: { getal: number; label: string; voor?: ReactNode }[] = [
    m.feedback > 0 && { getal: m.feedback, label: m.feedback === 1 ? "persoon gaf mij feedback" : "mensen gaven mij feedback" },
    m.acties > 0 && { getal: m.acties, label: m.acties === 1 ? "actie afgerond" : "acties afgerond" },
    { getal: m.maanden, label: m.maanden === 1 ? "maand onderweg" : "maanden onderweg" },
  ].filter((x): x is { getal: number; label: string } => !!x);
  const heel = m.stappen === m.stappenTotaal;
  return (
    <section ref={ref} className={cx(s.band, s.mijlpalen, s.pdfPage)} aria-labelledby="mijlpalen-kop">
      <div aria-hidden className={s.confetti}>
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ "--x": `${(i * 53) % 100}%`, "--y": `${(i * 37) % 100}%`, "--k": ["#fbbf3c", "#fff3c4", "#f6913a", "#ffffff"][i % 4], "--v": `${(i % 6) * 0.4}s` } as CSSProperties} />
        ))}
      </div>
      <div className={s.wrap}>
        <p className={s.mijlpalenKicker}>{heel ? "★ Traject afgerond" : "★ Goed bezig"}</p>
        <h2 id="mijlpalen-kop" className={s.h2}>Wat ik al heb neergezet</h2>
        <div className={s.mijlpalenGrid}>
          <div className={s.ringBlok}>
            <Ring waarde={m.stappen} totaal={m.stappenTotaal} start={inBeeld} statisch={statisch} />
            <p>
              <strong>{heel ? "Alle stappen gezet" : "stappen gezet"}</strong>
              <br />
              van inzicht naar een eigen plan
            </p>
          </div>
          <div className={s.tegels}>
            {tegels.map((t) => (
              <div key={t.label} className={s.tegel}>
                <span className={s.tegelGetal}>
                  <Teller tot={t.getal} start={inBeeld} statisch={statisch} />
                </span>
                <span>{t.label}</span>
              </div>
            ))}
            {m.energie && m.energie.naar > m.energie.van && (
              <div className={cx(s.tegel, s.tegelEnergie)}>
                <span className={s.tegelGetal}>
                  {m.energie.van}
                  <svg viewBox="0 0 40 24" aria-hidden className={s.pijl}>
                    <path d="M2 20 L16 12 L24 16 L38 4 M30 4 h8 v8" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <Teller tot={m.energie.naar} start={inBeeld} statisch={statisch} />
                </span>
                <span>mijn energie, sinds mijn eerste reflectie</span>
              </div>
            )}
          </div>
        </div>
        <div className={s.medailles}>
          {d.route.map((ph, i) => (
            <Medaille key={ph.title} titel={ph.title} klaar={m.fasenKlaar.includes(ph.title)} i={i} />
          ))}
          {m.reflecties > 0 && (
            <Medaille titel="Na het traject" klaar i={d.route.length} tekst={`${m.reflecties} ${m.reflecties === 1 ? "reflectie" : "reflecties"}`} />
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Drieluik als panorama ----------
const PANORAMA_B = 400;
const PANORAMA_H = 300;

function Boom({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-3 0 L-2 -34 L2 -34 L3 0Z" fill="#5a2a18" />
      <circle cx="0" cy="-46" r="20" fill="#e2492f" />
      <circle cx="-13" cy="-36" r="13" fill="#ee7203" />
      <circle cx="13" cy="-37" r="14" fill="#f6913a" />
      <circle cx="4" cy="-56" r="11" fill="#fbbf3c" opacity=".9" />
    </g>
  );
}

function Panorama({ deel, uid }: { deel: number; uid: string }) {
  const id = (n: string) => `${uid}-${n}`;
  return (
    <svg viewBox={`${deel * PANORAMA_B} 0 ${PANORAMA_B} ${PANORAMA_H}`} preserveAspectRatio="xMidYMid slice" className={s.panorama} aria-hidden>
      <defs>
        <linearGradient id={id("lucht")} x1="0" x2="1">
          <stop offset="0" stopColor="#2b1b3a" />
          <stop offset=".25" stopColor="#6e2f4e" />
          <stop offset=".45" stopColor="#c8452c" />
          <stop offset=".62" stopColor="#ee7203" />
          <stop offset=".8" stopColor="#fbbf3c" />
          <stop offset="1" stopColor="#fff0bf" />
        </linearGradient>
        <linearGradient id={id("heuvel1")} x1="0" x2="1">
          <stop offset="0" stopColor="#4a2234" />
          <stop offset=".5" stopColor="#a8391f" />
          <stop offset="1" stopColor="#f08a2a" />
        </linearGradient>
        <linearGradient id={id("heuvel2")} x1="0" x2="1">
          <stop offset="0" stopColor="#24141c" />
          <stop offset=".5" stopColor="#6d2414" />
          <stop offset="1" stopColor="#c4511d" />
        </linearGradient>
        <radialGradient id={id("gloed")}>
          <stop offset="0" stopColor="#fff8dc" stopOpacity=".95" />
          <stop offset=".4" stopColor="#fde7a8" stopOpacity=".5" />
          <stop offset="1" stopColor="#fde7a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="300" fill={`url(#${id("lucht")})`} />
      {/* Toen: sterren en een zon die nog moet opkomen */}
      <g className={s.sterren}>
        {[[40, 40], [95, 85], [150, 30], [210, 70], [270, 25], [330, 60], [370, 110], [60, 130], [180, 120], [300, 140]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} fill="#fff" style={{ animationDelay: `${(i % 5) * 0.6}s` }} />
        ))}
      </g>
      <circle cx="250" cy="228" r="26" fill="#f6913a" opacity=".75" />
      {/* Nu: de zon staat hoger */}
      <circle cx="640" cy="118" r="60" fill={`url(#${id("gloed")})`} opacity=".7" />
      <circle cx="640" cy="118" r="30" fill="#fbbf3c" />
      {/* Straks: volle zon met stralen */}
      <circle cx="1010" cy="74" r="110" fill={`url(#${id("gloed")})`} />
      <g className={s.stralen} style={{ transformOrigin: "1010px 74px" }}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="1010" y1="14" x2="1010" y2="-8" stroke="#fff6d8" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30} 1010 74)`} />
        ))}
      </g>
      <circle cx="1010" cy="74" r="40" fill="#fff6d8" />
      {/* Vogels */}
      {[[860, 60], [895, 45], [1120, 120], [1150, 100]].map(([x, y], i) => (
        <path key={i} d={`M${x - 9} ${y} q5 -6 9 0 q4 -6 9 0`} fill="none" stroke="#7a2a12" strokeWidth="2.2" strokeLinecap="round" opacity=".7" />
      ))}
      <path d="M0 230 C150 192 300 214 420 202 S700 168 820 160 S1080 118 1200 128 L1200 300 L0 300Z" fill={`url(#${id("heuvel1")})`} opacity=".85" />
      <path d="M0 262 C200 236 330 258 450 246 S760 214 900 204 S1100 178 1200 184 L1200 300 L0 300Z" fill={`url(#${id("heuvel2")})`} />
      {/* De weg van toen naar straks */}
      <path d="M30 300 C160 272 260 288 380 266 S620 252 720 234 S960 212 1080 190 S1170 178 1200 174" fill="none" stroke="#fde7c4" strokeWidth="9" strokeLinecap="round" opacity=".9" />
      <path className={s.weg} d="M30 300 C160 272 260 288 380 266 S620 252 720 234 S960 212 1080 190 S1170 178 1200 174" fill="none" stroke="#c4511d" strokeWidth="2" strokeDasharray="9 11" />
      {/* Groei: zaadje, jonge boom, volle boom */}
      <g transform="translate(300 262)">
        <path d="M0 0 V-14" stroke="#f6913a" strokeWidth="2.5" />
        <path d="M0 -10 q-10 -2 -12 -12 q10 0 12 10Z M0 -12 q10 -4 13 -14 q-11 0 -13 12Z" fill="#fbbf3c" />
      </g>
      <Boom x={540} y={250} k={0.75} />
      <Boom x={900} y={210} k={1.25} />
      <Boom x={960} y={206} k={0.8} />
      {/* Vlag op de top */}
      <g transform="translate(1140 178)">
        <line x1="0" y1="0" x2="0" y2="-52" stroke="#3b1c10" strokeWidth="3" />
        <path className={s.vlag} d="M1 -52 L30 -44 L1 -36Z" fill="#dc4d0e" />
      </g>
      {/* Je bent hier */}
      <g className={s.pin} transform="translate(668 236)">
        <ellipse cx="0" cy="4" rx="8" ry="3" fill="#000" opacity=".25" />
        <path d="M0 0 C-14 -16 -14 -36 0 -36 C14 -36 14 -16 0 0Z" fill="#fff" stroke="#dc4d0e" strokeWidth="3" />
        <circle cx="0" cy="-24" r="5" fill="#dc4d0e" />
      </g>
    </svg>
  );
}

const MOMENT = ["Toen", "Nu", "Straks"] as const;
const PLEK: CSSProperties[] = [
  { left: "7%", top: "9%" },
  { right: "7%", top: "26%" },
  { left: "16%", top: "45%" },
];

function Paneel({ i, beelden, tekst, uid }: { i: number; beelden: string; tekst: string; uid: string }) {
  const k = drieluikKolommen[i];
  const woorden = beelden.split(/[,;\n]/).map((w) => w.trim()).filter(Boolean).slice(0, 3);
  return (
    <figure className={s.paneel} data-deel={i}>
      <div className={s.paneelBeeld}>
        <Panorama deel={i} uid={uid} />
        {woorden.map((w, j) => (
          <span key={w} className={s.beeldWoord} style={{ ...PLEK[j], animationDelay: `${j * 0.8 + i * 0.3}s` }}>
            {w}
          </span>
        ))}
        {i === 1 && <span className={s.hierLabel}>Hier sta ik nu</span>}
      </div>
      <figcaption className={s.paneelTekst}>
        <span className={s.paneelMoment}>
          <strong>{MOMENT[i]}</strong> · {k.label}
        </span>
        <p>{tekst || "Nog niet ingevuld."}</p>
      </figcaption>
    </figure>
  );
}

export function DrieluikPanorama({ d, pdf }: { d: NonNullable<ProfielSiteData["drieluik"]>; pdf?: boolean }) {
  const heeftPrive = drieluikKolommen.some((k) => d.prive[k.key].tekst);
  const [mode, setMode] = useState<"zakelijk" | "prive">("zakelijk");
  const modes = pdf ? (heeftPrive ? (["zakelijk", "prive"] as const) : (["zakelijk"] as const)) : ([mode] as const);
  return (
    <>
      {heeftPrive && !pdf && (
        <div className={cx(s.row, s.noPrint)} style={{ marginBottom: 28 }}>
          <button className={s.pill} aria-pressed={mode === "zakelijk"} onClick={() => setMode("zakelijk")}>Zakelijk</button>
          <button className={s.pill} aria-pressed={mode === "prive"} onClick={() => setMode("prive")}>Privé</button>
        </div>
      )}
      {modes.map((m) => (
        <div key={m} style={{ marginBottom: pdf && heeftPrive ? 36 : 0 }}>
          {pdf && heeftPrive && <p className={s.disp} style={{ fontSize: 18, margin: "0 0 12px" }}>{m === "zakelijk" ? "Zakelijk" : "Privé"}</p>}
          <div className={s.triptiek}>
            {drieluikKolommen.map((k, i) => (
              <Paneel key={k.key} i={i} beelden={d[m][k.key].beelden} tekst={d[m][k.key].tekst} uid={`dl-${m}-${i}`} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

// ---------- Fase van het bedrijf ----------
const FASE_PAD = [
  { key: "start", label: "Start" },
  { key: "groei", label: "Groei" },
  { key: "stabiel", label: "Stabiel" },
] as const;

export function FaseStepper({ fase }: { fase: string }) {
  const idx = FASE_PAD.findIndex((f) => f.key === fase);
  if (idx < 0) return null;
  return (
    <ol className={s.fasePad} aria-label="Fase van mijn bedrijf">
      {FASE_PAD.map((f, i) => (
        <li key={f.key} data-stand={i < idx ? "voorbij" : i === idx ? "nu" : "straks"} aria-current={i === idx ? "step" : undefined}>
          <span className={s.faseBol}>{i < idx ? "✓" : i + 1}</span>
          <span>{f.label}</span>
        </li>
      ))}
    </ol>
  );
}
