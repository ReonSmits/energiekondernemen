"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { drieluikKolommen, perspectieven, smarti, type Perspectief } from "@/lib/instruments/verdieping";
import s from "./profiel-site.module.css";
import type { ProfielSiteData } from "./types";

type SetStatus = (id: string, status: "open" | "bezig" | "klaar") => Promise<void>;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const kleuren = ["var(--geel)", "var(--rood)", "var(--groen)", "var(--paars)"];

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

function Section({ id, num, title, className, children, intro }: { id: string; num: string; title: ReactNode; className?: string; children: ReactNode; intro?: ReactNode }) {
  return (
    <section id={id} className={cx(s.band, className)}>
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
function Badge({ text }: { text: string }) {
  const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean).slice(0, 3);
  const ring = (words.length ? words.join(" · ") + " · " : "ENERGIEK · ONDERNEMEN · ").repeat(words.join(" ").length < 14 ? 2 : 1);
  return (
    <svg viewBox="0 0 200 200" className={s.badge} aria-hidden>
      <circle cx="100" cy="100" r="92" fill="var(--geel)" stroke="var(--donker)" strokeWidth="3" />
      <g className={s.spin} style={{ transformOrigin: "100px 100px" }}>
        <path id="badgeRing" d="M100,100 m-68,0 a68,68 0 1,1 136,0 a68,68 0 1,1 -136,0" fill="none" />
        <text fontSize="15" fontWeight="800" letterSpacing="3" fill="var(--donker)" style={{ fontFamily: "var(--font-unbounded)" }}>
          <textPath href="#badgeRing">{ring}</textPath>
        </text>
      </g>
      <path d="M100 82 L106 96 L120 100 L106 104 L100 118 L94 104 L80 100 L94 96 Z" fill="var(--rood)" />
    </svg>
  );
}

function Hero({ d, show }: { d: ProfielSiteData; show: (id: string) => boolean }) {
  const v = d.verhaal;
  const kop1 = v?.kop1 || d.voornaam;
  const kop2 = v?.kop2 || (d.stijl ? `de ${d.stijl.dominant.name.toLowerCase()}` : "ondernemer");
  const kernzin = v?.kernzin || d.stijl?.dominant.tagline || "Mijn persoonlijke profiel, advies en actieplan.";
  const tegel = v?.tegel || (d.kernwaarden?.core.length ? d.kernwaarden.core.slice(0, 3).join(", ") : "Elke stap telt.");
  return (
    <section className={cx(s.band, s.dark)} style={{ overflow: "hidden" }}>
      <div className={s.blob} style={{ width: 420, height: 420, right: -80, top: -120, background: "radial-gradient(circle, #ee7203aa, #e2492f55 60%, transparent 70%)" }} />
      <div className={s.blob} style={{ width: 320, height: 320, left: -120, bottom: -140, background: "radial-gradient(circle, #12a59488, transparent 70%)" }} />
      <div className={cx(s.wrap, s.hero)}>
        <div className={s.heroText}>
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
          <Badge text={v?.badge || (d.kernwaarden?.core.slice(0, 3).join(" ") ?? "")} />
          <div className={cx(s.tegel, s.float)}>{tegel}</div>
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
function Levenswiel({ d }: { d: NonNullable<ProfielSiteData["levenswiel"]> }) {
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
      </div>
      <div>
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
        {d.volgendeStap && <p style={{ marginTop: 20, fontWeight: 700 }}>Mijn volgende stap: {d.volgendeStap}</p>}
      </div>
    </div>
  );
}

// ---------- Ikigai ----------
const ikigaiPos: Record<string, { x: number; y: number; circle?: { cx: number; cy: number; color: string } }> = {
  waarden: { x: 200, y: 62, circle: { cx: 200, cy: 128, color: "var(--geel)" } },
  talenten: { x: 66, y: 200, circle: { cx: 128, cy: 200, color: "var(--paars)" } },
  energie: { x: 334, y: 200, circle: { cx: 272, cy: 200, color: "var(--rood)" } },
  bijdrage: { x: 200, y: 340, circle: { cx: 200, cy: 272, color: "var(--groen)" } },
  kracht: { x: 146, y: 146 },
  passie: { x: 254, y: 146 },
  rol: { x: 146, y: 258 },
  ambitie: { x: 254, y: 258 },
};

function Ikigai({ d }: { d: NonNullable<ProfielSiteData["ikigai"]> }) {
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
              <text x={p.x} y={p.y} textAnchor="middle" fontSize={p.circle ? 14 : 13} fontWeight="800" fill={sel === k ? "var(--geel)" : p.circle?.color ?? "#fff"} style={{ fontFamily: "var(--font-unbounded)" }}>
                {d.labels[k]}
              </text>
              {woorden.map((w, i) => (
                <text key={w} x={p.x} y={p.y + 15 + i * 13} textAnchor="middle" fontSize="11" fill="#fff" opacity="0.8">{w}</text>
              ))}
            </g>
          );
        })}
        <g onClick={() => setSel("kern")} style={{ cursor: "pointer" }}>
          <rect x="140" y="184" width="120" height="34" rx="17" fill="var(--rood)" stroke="#fff" strokeWidth="2" />
          <text x="200" y="206" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-unbounded)" }}>
            {(d.kern || "Impact").slice(0, 16)}
          </text>
        </g>
      </svg>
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
    </div>
  );
}

// ---------- Drieluik ----------
function Drieluik({ d }: { d: NonNullable<ProfielSiteData["drieluik"]> }) {
  const heeftPrive = drieluikKolommen.some((k) => d.prive[k.key].tekst);
  const [mode, setMode] = useState<"zakelijk" | "prive">("zakelijk");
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
              <span className={s.tag} style={{ background: kleuren[i], alignSelf: "flex-start" }}>{k.label}</span>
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
        <div className={s.dark} style={{ borderRadius: 24, padding: "clamp(20px, 3vw, 32px)", marginTop: 40 }}>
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
  };
  const show = (id: string) => !d.shared || filled[id];
  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  return (
    <div className={s.site}>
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
                    <p className={s.disp} style={{ fontSize: 18, color: ["var(--oranje)", "var(--rood)", "var(--groen)"][i], margin: "0 0 8px" }}>{t}</p>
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

      {show("stijl") && (
        <Section id="stijl" num={num()} title="Mijn ondernemersstijl" className={s.white} intro={d.stijl?.respondents ? `Mijn eigen beeld, met als streepje het gemiddelde van ${d.stijl.respondents} mensen om mij heen.` : undefined}>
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
                <ul style={{ margin: 0, paddingLeft: 20 }}>{d.stijl.dominant.strengths.map((x) => <li key={x}>{x}</li>)}</ul>
                <p style={{ margin: "6px 0 0", fontWeight: 700 }}>Waar ik op let</p>
                <ul style={{ margin: 0, paddingLeft: 20 }}>{d.stijl.dominant.pitfalls.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          ) : (
            <Empty readOnly={ro} text="Vul de vragenlijst Ondernemersstijl in." href="/portal/profiel" cta="Naar de vragenlijst" />
          )}
        </Section>
      )}

      {show("levenswiel") && (
        <Section id="levenswiel" num={num()} title={<>Mijn levenswiel <span style={{ color: "#fff" }}>in beweging</span></>} className={s.teal} intro="Schuif van toen via nu naar straks.">
          {d.levenswiel ? <Levenswiel d={d.levenswiel} /> : <Empty readOnly={ro} text="Vul je levenswiel in: toen, nu en straks." href="/portal/levenswiel" cta="Naar het levenswiel" />}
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
                    <span key={v} className={s.valueBig} style={{ background: kleuren[i], color: i === 3 ? "var(--donker)" : undefined }}>{v}</span>
                  ) : (
                    <span key={v} className={s.tag}>{v}</span>
                  ),
                )}
                {d.kernwaarden.overig.slice(0, 6).map((v) => (
                  <span key={v} className={s.tag} style={{ opacity: 0.6 }}>{v}</span>
                ))}
              </div>
              {d.kernwaarden.kompas && <p className={s.lead} style={{ marginTop: 28, fontWeight: 600 }}>{d.kernwaarden.kompas}</p>}
            </>
          ) : (
            <Empty readOnly={ro} text="Ontdek je kernwaarden en schrijf je persoonlijk kompas." href="/portal/kernwaarden" cta="Naar kernwaarden" />
          )}
        </Section>
      )}

      {show("ikigai") && (
        <Section id="ikigai" num={num()} title={<>Mijn leiderschap <span style={{ color: "var(--geel)" }}>ikigai</span></>} className={s.dark} intro="Tik op een onderdeel.">
          {d.ikigai ? <Ikigai d={d.ikigai} /> : <Empty readOnly={ro} text="Breng je waarden, talenten, energie en bijdrage samen." href="/portal/ikigai" cta="Naar de ikigai" />}
        </Section>
      )}

      {show("drieluik") && (
        <Section id="drieluik" num={num()} title="Mijn drieluik" intro="Verleden, heden en toekomst.">
          {d.drieluik ? <Drieluik d={d.drieluik} /> : <Empty readOnly={ro} text="Maak je drieluik: verleden, heden en toekomst." href="/portal/drieluik" cta="Naar het drieluik" />}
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

      {d.advies.length > 0 && (
        <Section id="advies" num={num()} title="Advies voor mij" intro="Uit de totaalanalyse: hier zit voor mij nu de meeste winst.">
          <div className={s.grid3}>
            {d.advies.map((a, i) => (
              <div key={a.title} className={s.card}>
                <span className={s.tag} style={{ background: kleuren[i], alignSelf: "flex-start" }}>Advies {i + 1}</span>
                <p className={s.disp} style={{ fontSize: 20, margin: 0 }}>{a.title}</p>
                <p style={{ margin: 0, fontSize: 15, opacity: 0.8 }}>{a.why}</p>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15 }}>{a.steps.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>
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

      {d.verhaal?.les && (
        <section className={cx(s.band, s.yellow)}>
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
              <button onClick={() => window.print()} className={s.btn}>Opslaan als PDF</button>
            </div>
          </div>
        </section>
      )}

      <footer className={cx(s.band, s.dark)} style={{ paddingTop: 28, paddingBottom: 28 }}>
        <div className={cx(s.wrap, s.row)} style={{ justifyContent: "space-between", fontSize: 15 }}>
          <span>{d.naam} · Persoonlijk profiel</span>
          <span>Energiek Ondernemen</span>
        </div>
      </footer>
    </div>
  );
}
