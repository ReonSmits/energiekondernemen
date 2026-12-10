"use server";

import { and, eq, like } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStep, requireUser } from "@/lib/auth";
import { saveAssessment } from "@/lib/data";
import { db, schema } from "@/lib/db";
import {
  doelActieKey,
  drieluikKolommen,
  ikigaiDelen,
  levensgebieden,
  perspectieven,
  smarti,
  verhaalVelden,
  type DoelenData,
  type DrieluikData,
  type IkigaiData,
  type LevenswielData,
  type VerhaalData,
} from "@/lib/instruments/verdieping";

const text = (f: FormData, name: string, max = 1500) => String(f.get(name) ?? "").trim().slice(0, max);
const score = (f: FormData, name: string) => {
  const n = Number(f.get(name));
  return Number.isFinite(n) ? Math.min(10, Math.max(0, Math.round(n * 2) / 2)) : 5;
};
const done = (path: string) => {
  revalidatePath("/portal", "layout");
  redirect(`${path}?opgeslagen=1`);
};

export async function saveLevenswiel(f: FormData) {
  const user = await requireStep("levenswiel");
  const data: LevenswielData = {
    scores: Object.fromEntries(
      levensgebieden.map((g) => [
        g.key,
        { toen: score(f, `${g.key}.toen`), nu: score(f, `${g.key}.nu`), straks: score(f, `${g.key}.straks`) },
      ]),
    ) as LevenswielData["scores"],
    volgendeStap: text(f, "volgendeStap", 600),
  };
  await saveAssessment(user.id, "levenswiel", data, true);
  done("/portal/levenswiel");
}

export async function saveIkigai(f: FormData) {
  const user = await requireStep("ikigai");
  const data: IkigaiData = {
    delen: Object.fromEntries(
      ikigaiDelen.map((d) => [d.key, { tekst: text(f, `${d.key}.tekst`, 600), woorden: text(f, `${d.key}.woorden`, 80) }]),
    ) as IkigaiData["delen"],
    kern: text(f, "kern", 40),
    impact: text(f, "impact", 400),
  };
  const complete = ikigaiDelen.filter((d) => data.delen[d.key].tekst).length >= 6 && !!data.impact;
  await saveAssessment(user.id, "ikigai", data, complete);
  done("/portal/ikigai");
}

export async function saveDrieluik(f: FormData) {
  const user = await requireStep("drieluik");
  const deel = (soort: "zakelijk" | "prive") =>
    Object.fromEntries(
      drieluikKolommen.map((k) => [k.key, { beelden: text(f, `${soort}.${k.key}.beelden`, 300), tekst: text(f, `${soort}.${k.key}.tekst`, 900) }]),
    ) as DrieluikData["zakelijk"];
  const data: DrieluikData = { zakelijk: deel("zakelijk"), prive: deel("prive") };
  const complete = drieluikKolommen.every((k) => data.zakelijk[k.key].tekst);
  await saveAssessment(user.id, "drieluik", data, complete);
  done("/portal/drieluik");
}

export async function saveDoelen(f: FormData) {
  const user = await requireStep("doelen");
  const data = Object.fromEntries(
    perspectieven.map((p) => [
      p.key,
      {
        titel: text(f, `${p.key}.titel`, 120),
        waarom: text(f, `${p.key}.waarom`, 600),
        over3jaar: text(f, `${p.key}.over3jaar`, 600),
        over1jaar: text(f, `${p.key}.over1jaar`, 600),
        ditKwartaal: text(f, `${p.key}.ditKwartaal`, 600),
        smarti: Object.fromEntries(smarti.map((s) => [s.key, text(f, `${p.key}.smarti.${s.key}`, 300)])),
        acties: [0, 1, 2].map((i) => text(f, `${p.key}.actie.${i}`, 200)),
      },
    ]),
  ) as DoelenData;
  const complete = perspectieven.every((p) => data[p.key].titel && data[p.key].ditKwartaal && data[p.key].acties.some(Boolean));
  await saveAssessment(user.id, "doelen", data, complete);

  // Acties van dit kwartaal komen in de actielijst. Gewijzigde teksten worden bijgewerkt, de status blijft staan.
  const existing = await db
    .select({ id: schema.actions.id, key: schema.actions.key })
    .from(schema.actions)
    .where(and(eq(schema.actions.userId, user.id), like(schema.actions.key, "doel:%")));
  const byKey = new Map(existing.map((e) => [e.key, e.id]));
  for (const p of perspectieven) {
    for (const [i, title] of data[p.key].acties.entries()) {
      const key = doelActieKey(p.key, i);
      const id = byKey.get(key);
      if (title && id) await db.update(schema.actions).set({ title }).where(eq(schema.actions.id, id));
      else if (title) await db.insert(schema.actions).values({ userId: user.id, key, title, source: "doel", position: i });
      else if (id) await db.delete(schema.actions).where(eq(schema.actions.id, id));
    }
  }
  done("/portal/doelen");
}

export async function saveVerhaal(f: FormData) {
  const user = await requireStep("verhaal");
  const data = Object.fromEntries(verhaalVelden.map((v) => [v.key, text(f, v.key, v.max)])) as VerhaalData;
  const complete = !!(data.kop1 && data.kernzin && data.nu);
  await saveAssessment(user.id, "verhaal", data, complete);
  done("/portal/verhaal");
}
