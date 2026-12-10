import "server-only";
import { inArray, like, or } from "drizzle-orm";
import { analyseReflectieRegels } from "./ai/reflectie";
import { DEFAULT_COACH_NAME } from "./ai/prompt";
import { profielBasis, type ProfielAi } from "./ai/profiel";
import { buildReport } from "./advice";
import { encrypt, encryptJson, newToken, sha256 } from "./crypto";
import { loadAnalysis } from "./data";
import { db, schema } from "./db";
import type { Module } from "./db/schema";
import { DEMO_DOMAIN } from "./demo";
import type { Reflectie, ReflectieAnalyse } from "./reflectie";
import type { IntakeData } from "./instruments/intake";
import type { KernwaardenData } from "./instruments/kernwaarden";
import type { PlanData } from "./instruments/plan";
import { PROFIEL_VERSION } from "./instruments/profiel";
import { QUICKSCAN_VERSION } from "./instruments/quickscan";
import type { DoelenData, DrieluikData, IkigaiData, LevenswielData, VerhaalData } from "./instruments/verdieping";

// Alle personen, bedrijven en antwoorden hieronder zijn verzonnen.

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY);
const jitter = [0, 1, 0, -1, 0, 1, -1, 0];
const clamp = (n: number) => Math.min(5, Math.max(1, n));

/** Likert-antwoorden per schaal: items 1-7 op het niveau, item 8 is omgekeerd gesteld. */
function styleAnswers(levels: Record<"p" | "v" | "o" | "s", number>, seed = 0) {
  const out: Record<string, number> = {};
  for (const [k, level] of Object.entries(levels)) {
    for (let i = 1; i <= 8; i++) {
      const v = clamp(level + (level > 1 && level < 5 ? jitter[(i + seed) % 8] : 0));
      out[`${k}${i}`] = i === 8 ? 6 - v : v;
    }
  }
  return out;
}

const qsReverse = new Set(["b2", "b5", "f3", "e2", "e4", "g3", "g4"]);
function quickscanAnswers(levels: Record<"b" | "f" | "e" | "g", number>) {
  const out: Record<string, number> = {};
  for (const [k, level] of Object.entries(levels)) {
    for (let i = 1; i <= 6; i++) {
      const id = `${k}${i}`;
      const v = clamp(Math.round(level) + (level > 1 && level < 5 ? jitter[i % 8] : 0));
      out[id] = qsReverse.has(id) ? 6 - v : v;
    }
  }
  return out;
}

type Seed = { module: Module; data: unknown; done: boolean; version?: string; daysAgo: number };

async function saveAll(userId: string, seeds: Seed[]) {
  if (!seeds.length) return;
  await db.insert(schema.assessments).values(
    seeds.map((s) => ({
      userId,
      module: s.module,
      data: encryptJson(s.data),
      status: s.done ? ("afgerond" as const) : ("bezig" as const),
      completedAt: s.done ? ago(s.daysAgo) : null,
      updatedAt: ago(s.daysAgo),
      createdAt: ago(s.daysAgo + 1),
      instrumentVersion: s.version,
    })),
  );
}

type DemoFeedback = {
  name: string;
  relation: string;
  answers?: Record<string, number>;
  open?: { waardering: string; groei: string };
  /** Dagen geleden uitgenodigd, en hoeveel automatische herinneringen er al zijn gegaan. */
  sentDaysAgo?: number;
  reminders?: number;
};

async function feedback(userId: string, list: DemoFeedback[]) {
  await db.insert(schema.feedbackRequests).values(
    list.map((f, i) => {
      const sent = f.sentDaysAgo ?? 30 - i;
      return {
        userId,
        name: f.name,
        relation: f.relation,
        email: f.answers ? null : encrypt(`${f.name.toLowerCase()}@example.com`),
        tokenHash: sha256(newToken()),
        answers: f.answers ? encryptJson(f.answers) : null,
        openAnswers: f.open ? encryptJson(f.open) : null,
        sentAt: ago(sent),
        completedAt: f.answers ? ago(Math.max(sent - 5, 1)) : null,
        remindersSent: f.reminders ?? 0,
        remindedAt: f.reminders ? ago(Math.max(sent - 7 * f.reminders, 1)) : null,
        // Openstaande demo-uitnodigingen blijven geldig; demo-accounts versturen nooit mail.
        expiresAt: new Date(Date.now() + (f.answers ? 10 : Math.max(21 - sent, 3)) * DAY),
      };
    }),
  );
}

/** Neemt de belangrijkste adviezen over in het actieplan, zoals een ondernemer dat met één klik doet. */
async function adoptAdvice(userId: string, name: string, n: number, done = 0) {
  const report = buildReport(await loadAnalysis(userId, name));
  const picked = report.actions.slice(0, n);
  if (!picked.length) return;
  await db.insert(schema.actions).values(
    picked.map((a, i) => ({
      userId,
      key: a.key,
      title: a.title,
      description: encrypt([a.why, "", ...a.steps.map((s) => `• ${s}`)].join("\n")),
      source: "advies",
      status: i < done ? ("klaar" as const) : ("open" as const),
      createdAt: ago(20 - i),
    })),
  );
}

// ---------------------------------------------------------------- Sanne: alle stappen doorlopen

const sanneIntake: IntakeData = {
  bedrijfsnaam: "De Vries Interieurbouw",
  sector: "Interieurbouw en maatwerk",
  jarenOndernemer: "12",
  medewerkers: "5-19",
  fase: "groei",
  urenPerWeek: "60",
  aanleiding: ["balans", "regie"],
  uitdaging: "Alles komt op mijn bord terecht. Ik sta nog veel zelf op de bouw en 's avonds doe ik de offertes en de administratie.",
  ambitie: "Een team dat zelfstandig topwerk levert, en ik die ontwerpt, stuurt en vier dagen per week werkt.",
  doelCoaching: "Meer rust en grip, en leren loslaten zonder dat de kwaliteit eronder lijdt.",
};

const sanneKernwaarden: KernwaardenData = {
  step: 4,
  selected: ["Autonomie", "Kwaliteit", "Familie", "Integriteit", "Ontwikkeling", "Vrijheid", "Vertrouwen", "Resultaat"],
  core: ["Kwaliteit", "Autonomie", "Familie", "Integriteit", "Ontwikkeling"],
  meanings: {
    Kwaliteit: { betekenis: "Wat ik aflever klopt tot in het kleinste detail.", gedrag: "Ik controleer elk project voor de oplevering en spreek het team aan op de afwerking." },
    Autonomie: { betekenis: "Ik bepaal zelf welke klussen ik aanneem en hoe ik werk.", gedrag: "Ik zeg nee tegen klanten die niet bij ons passen." },
    Familie: { betekenis: "Mijn gezin is de reden dat ik dit doe.", gedrag: "Ik eet minstens vier avonden per week thuis en de zondag is vrij." },
    Integriteit: { betekenis: "Ik doe wat ik zeg, ook als het tegenzit.", gedrag: "Ik bel een klant zelf als er iets misgaat en los het op." },
    Ontwikkeling: { betekenis: "Ik wil blijven leren, en mijn mensen ook.", gedrag: "Ieder teamlid krijgt één opleiding per jaar." },
  },
  kompas:
    "Ik laat me leiden door kwaliteit, autonomie, familie, integriteit en ontwikkeling.\n\nKwaliteit: ik controleer elk project voor de oplevering.\n\nAutonomie: ik kies de klanten die bij ons passen.\n\nFamilie: vier avonden per week thuis, de zondag is vrij.\n\nIntegriteit: als er iets misgaat, bel ik zelf.\n\nOntwikkeling: ieder teamlid leert elk jaar iets nieuws.",
};

const sannePlan: PlanData = {
  motivatie: "Ik wil iets moois maken met mijn handen en een team bouwen waar mensen trots op zijn.",
  visie: "Over drie jaar een zelfstandig team van twaalf mensen dat bekend staat om topkwaliteit maatwerk.",
  missie: "Wij maken interieurs waar mensen thuiskomen. Eerlijk advies, vakwerk tot in detail.",
  doelen: "Omzet plus vijftien procent bij gelijke uren. Zelf maximaal 45 uur per week. Marge naar twintig procent.",
  strategie: "Een werkvoorbereider aannemen, minder kleine klussen en vaste prijzen voor standaardwerk.",
  acties: "- Vacature werkvoorbereider plaatsen\n- Prijzen voor standaardwerk herzien\n- Vrijdagmiddag vrij plannen",
};

const sanneLevenswiel: LevenswielData = {
  scores: {
    groei: { toen: 5, nu: 7, straks: 8 },
    werk: { toen: 4, nu: 6, straks: 8 },
    geld: { toen: 5, nu: 6, straks: 7 },
    relatie: { toen: 7, nu: 6, straks: 8 },
    familie: { toen: 6, nu: 6, straks: 8 },
    vrienden: { toen: 6, nu: 4, straks: 7 },
    gezondheid: { toen: 6, nu: 4, straks: 8 },
    vrijetijd: { toen: 5, nu: 3, straks: 7 },
  },
  volgendeStap: "Elke week een vaste avond vrij en twee keer sporten.",
};

const sanneIkigai: IkigaiData = {
  delen: {
    waarden: { tekst: "Ik sta voor vakmanschap en eerlijkheid.", woorden: "vakmanschap, eerlijkheid" },
    talenten: { tekst: "Ik zie direct wat een ruimte nodig heeft.", woorden: "ruimtelijk inzicht, oplossen" },
    energie: { tekst: "Ik krijg energie van een mooi ontwerp en een blije klant bij de oplevering.", woorden: "ontwerpen, klanten" },
    bijdrage: { tekst: "Ik maak huizen en zaken waar mensen graag zijn.", woorden: "thuisgevoel" },
    kracht: { tekst: "Vakwerk dat klopt tot in detail.", woorden: "precisie" },
    passie: { tekst: "Iets moois bouwen met mijn handen en mijn team.", woorden: "bouwen" },
    rol: { tekst: "Ontwerper en meewerkend voorman.", woorden: "ontwerpen, leiden" },
    ambitie: { tekst: "Een team dat zelfstandig topwerk levert.", woorden: "team, groei" },
  },
  kern: "Bouwen aan ruimtes en mensen",
  impact: "Ik help mijn team groeien zodat zij met trots vakwerk leveren, ook als ik er niet bij ben.",
};

const sanneDrieluik: DrieluikData = {
  zakelijk: {
    verleden: { beelden: "werkplaats, schaafkrullen, oude bus", tekst: "Ik begon alleen in een kleine werkplaats en deed alles zelf, van offerte tot oplevering." },
    heden: { beelden: "volle agenda, team van zeven", tekst: "Het bedrijf groeit hard, maar ik sta nog te veel zelf op de bouw en alles loopt via mij." },
    toekomst: { beelden: "tekentafel, zon, trots team", tekst: "Ik ontwerp en stuur. Mijn team bouwt zelfstandig en ik heb tijd voor mijn gezin." },
  },
  prive: {
    verleden: { beelden: "zeilboot, vrienden", tekst: "Elke zomer zeilen met vrienden, veel buiten." },
    heden: { beelden: "laptop op de bank", tekst: "Te weinig tijd voor sport en vrienden. 's Avonds nog offertes." },
    toekomst: { beelden: "fiets, keukentafel", tekst: "Weer fit, vaste avonden met het gezin en één keer per maand met vrienden weg." },
  },
};

const sanneDoelen: DoelenData = {
  persoon: {
    titel: "Fit en uitgerust",
    waarom: "Zonder energie geen bedrijf en geen gezin.",
    over3jaar: "Ik sport drie keer per week en voel me fit.",
    over1jaar: "Ik werk maximaal 45 uur per week.",
    ditKwartaal: "Twee keer per week sporten.",
    smarti: {
      s: "Twee vaste sportmomenten per week.",
      m: "Ik houd het bij in mijn agenda.",
      a: "Mijn partner en Tim weten ervan en houden me eraan.",
      r: "Twee keer per week past naast het werk.",
      t: "Voor 1 april staat het ritme.",
      i: "Ik word er rustiger en scherper van.",
    },
    acties: ["Sportschool kiezen en inschrijven", "Vaste sporttijden in de agenda", "Vrijdagavond werkvrij"],
  },
  ondernemer: {
    titel: "Van vakman naar ondernemer",
    waarom: "Ik wil bouwen aan het bedrijf, niet alleen in het bedrijf.",
    over3jaar: "Ik ontwerp en stuur, het team voert uit.",
    over1jaar: "Twee dagen per week niet op de bouw.",
    ditKwartaal: "Eén vaste kantoordag per week.",
    smarti: {
      s: "Elke maandag een kantoordag.",
      m: "Aantal maandagen dat het lukt.",
      a: "Tim neemt de werkvoorbereiding over.",
      r: "Het team kan één dag zonder mij.",
      t: "Vanaf deze maand, evaluatie na acht weken.",
      i: "Ik krijg ruimte om vooruit te kijken.",
    },
    acties: ["Kantoordag op maandag vastzetten", "Werkvoorbereiding overdragen aan Tim", "Weekstart met het team"],
  },
  onderneming: {
    titel: "Gezonde marge",
    waarom: "Rust en ruimte om te investeren in mensen en machines.",
    over3jaar: "Twintig procent marge.",
    over1jaar: "Vijftien procent marge.",
    ditKwartaal: "Nacalculatie op elk project.",
    smarti: {
      s: "Elk project krijgt een nacalculatie.",
      m: "Marge per project in een overzicht.",
      a: "Met een sjabloon van de boekhouder.",
      r: "Een uur per project.",
      t: "Vanaf nu, eerste overzicht eind van het kwartaal.",
      i: "Ik weet eindelijk waar we aan verdienen.",
    },
    acties: ["Nacalculatie-sjabloon maken", "Drie lopende projecten nacalculeren", "Tarieven herzien met boekhouder"],
  },
};

const sanneVerhaal: VerhaalData = {
  kop1: "bouwer en",
  kop2: "verbinder",
  kernzin: "Ik maak ruimtes waar mensen graag zijn, met een team dat trots is op zijn vak.",
  tegel: "Eerst richting dan snelheid",
  badge: "KWALITEIT VRIJHEID FAMILIE",
  verleden:
    "Ik begon twaalf jaar geleden alleen, in een kleine werkplaats. Ik deed alles zelf en leerde vooral door te doen. Klanten kwamen terug omdat het klopte.",
  nu: "Mijn bedrijf groeit en ik heb een team van zeven mensen. Ik merk dat alles nog via mij loopt. Ik kies er nu voor om los te laten en mijn mensen meer ruimte te geven.",
  toekomst:
    "Over drie jaar ontwerp en stuur ik. Mijn team bouwt zelfstandig topwerk. Ik werk vier dagen per week en ben er voor mijn gezin.",
  les: "Rust is ook werk.",
};

// ---------------------------------------------------------------- Mark: halverwege

const markIntake: IntakeData = {
  bedrijfsnaam: "Jansen Hoveniers",
  sector: "Hoveniers en tuinonderhoud",
  jarenOndernemer: "6",
  medewerkers: "1-4",
  fase: "herstart",
  urenPerWeek: "45",
  aanleiding: ["dip", "financien"],
  uitdaging: "Na een slecht jaar twijfel ik of ik door moet gaan. De omzet is gedaald en ik maak me zorgen over de vaste lasten.",
  ambitie: "Weer plezier in mijn werk en een bedrijf dat genoeg oplevert voor mij en twee vaste mensen.",
  doelCoaching: "Weten waar ik sta en een plan om verder te gaan.",
};

const markKernwaarden: KernwaardenData = {
  step: 2,
  selected: ["Deskundigheid", "Betrouwbaarheid", "Vrijheid", "Rust", "Kwaliteit", "Duurzaamheid", "Financiële zekerheid", "Loyaliteit"],
  core: [],
  meanings: {},
  kompas: "",
};

// ---------------------------------------------------------------- Fatima: net begonnen

const fatimaIntake: IntakeData = {
  bedrijfsnaam: "Studio Amrani",
  sector: "Grafisch ontwerp",
  jarenOndernemer: "2",
  medewerkers: "0",
  fase: "start",
  urenPerWeek: "",
  aanleiding: ["focus", "groei"],
  uitdaging: "",
  ambitie: "",
  doelCoaching: "",
};

// ---------------------------------------------------------------- Gesprek met de digitale coach

type Msg = { role: "user" | "assistant"; kind: "chat" | "tool"; content: unknown };
function sanneGesprek(): Msg[] {
  return [
    { role: "user", kind: "chat", content: "Ik heb het gevoel dat ik nergens meer aan toe kom. Waar begin ik?" },
    {
      role: "assistant",
      kind: "chat",
      content: [
        {
          type: "text",
          text: "Dat herken ik in je profiel, Sanne. Je QuickScan kleurt rood bij **balans** en **grip**, en je werkt zo'n 60 uur per week. Tegelijk heb je al een sterk doel gesteld: één vaste kantoordag per week.\n\nWat zou er gebeuren als je die kantoordag volgende week maandag echt vastzet?",
        },
      ],
    },
    { role: "user", kind: "chat", content: "Dan moet Tim de werkvoorbereiding overnemen. Maar ik weet niet of hij dat al kan." },
    {
      role: "assistant",
      kind: "chat",
      content: [
        {
          type: "text",
          text: "Goed dat je dat zegt. Jouw kernwaarde **kwaliteit** maakt loslaten lastig, en dat is begrijpelijk.\n\nEen kleine stap zou kunnen zijn: Tim bereidt één project voor en jullie lopen het op vrijdag samen na. Zal ik dat als actie in je actieplan zetten?",
        },
      ],
    },
    { role: "user", kind: "chat", content: "Ja, graag." },
    {
      role: "assistant",
      kind: "chat",
      content: [
        { type: "text", text: "Doe ik." },
        { type: "tool_use", id: "toolu_demo_1", name: "voeg_actie_toe", input: { titel: "Tim bereidt één project voor, vrijdag samen nalopen" } },
      ],
    },
    { role: "user", kind: "tool", content: [{ type: "tool_result", tool_use_id: "toolu_demo_1", content: "Actie toegevoegd aan het actieplan." }] },
    {
      role: "assistant",
      kind: "chat",
      content: [
        {
          type: "text",
          text: "Staat erin. Neem het ook mee naar je volgende gesprek met Eva, zij kan meedenken over hoe je Tim verder laat groeien.\n\nHoe voelt het om dit uit handen te geven?",
        },
      ],
    },
  ];
}

// ---------------------------------------------------------------- Herstellen

/** Verwijdert alle demo-accounts (met hun gegevens) en maakt ze opnieuw aan. */
/**
 * Zet de demo-accounts terug. Raakt alleen accounts op het demodomein aan.
 * `demosite`: ook het demo-beheeraccount en de instellingen van de digitale coach (alleen op een aparte demosite).
 */
/** Verwijdert alle accounts op het demodomein, met hun gegevens. */
export async function removeDemoAccounts() {
  const old = await db.select({ id: schema.users.id }).from(schema.users).where(like(schema.users.email, `%@${DEMO_DOMAIN}`));
  const ids = old.map((u) => u.id);
  if (!ids.length) return;
  await db.delete(schema.auditLog).where(or(inArray(schema.auditLog.actorId, ids), inArray(schema.auditLog.subjectId, ids)));
  await db.delete(schema.users).where(inArray(schema.users.id, ids));
  console.info(`[demo] ${ids.length} demo-accounts verwijderd`);
}

export async function resetDemo({ demosite }: { demosite: boolean }) {
  await removeDemoAccounts();
  // Instellingen die een bezoeker in beheer kan hebben aangepast. Op de normale site zijn dit echte instellingen.
  if (demosite) await db.delete(schema.settings).where(inArray(schema.settings.key, ["coach_name", "coach_prompt"]));

  const consent = { consentVersion: "2026-12", consentAt: ago(40) };
  const [coach] = await db.insert(schema.users).values({ email: `eva@${DEMO_DOMAIN}`, name: "Eva Bakker", role: "coach", ...consent }).returning();
  if (demosite) await db.insert(schema.users).values({ email: `beheer@${DEMO_DOMAIN}`, name: "Demo Beheerder", role: "admin", ...consent });
  const [sanne, mark, fatima] = await db
    .insert(schema.users)
    .values([
      { email: `sanne@${DEMO_DOMAIN}`, name: "Sanne de Vries", coachId: coach.id, aiConsentAt: ago(6), ...consent, createdAt: ago(40), openPhases: ["analyse", "verdieping", "plan", "reflectie"] },
      { email: `mark@${DEMO_DOMAIN}`, name: "Mark Jansen", coachId: coach.id, ...consent, createdAt: ago(14), openPhases: ["analyse", "verdieping"] },
      { email: `fatima@${DEMO_DOMAIN}`, name: "Fatima El Amrani", coachId: coach.id, ...consent, createdAt: ago(2), openPhases: ["analyse"] },
    ])
    .returning();

  // Sanne
  await saveAll(sanne.id, [
    { module: "intake", data: sanneIntake, done: true, daysAgo: 38 },
    { module: "profiel", data: { answers: styleAnswers({ p: 5, v: 4, o: 2, s: 3 }) }, done: true, version: PROFIEL_VERSION, daysAgo: 37 },
    { module: "quickscan", data: { answers: quickscanAnswers({ b: 2, f: 3.5, e: 3, g: 2 }) }, done: true, version: QUICKSCAN_VERSION, daysAgo: 36 },
    { module: "levenswiel", data: sanneLevenswiel, done: true, daysAgo: 30 },
    { module: "kernwaarden", data: sanneKernwaarden, done: true, daysAgo: 28 },
    { module: "ikigai", data: sanneIkigai, done: true, daysAgo: 24 },
    { module: "drieluik", data: sanneDrieluik, done: true, daysAgo: 20 },
    { module: "doelen", data: sanneDoelen, done: true, daysAgo: 16 },
    { module: "plan", data: sannePlan, done: true, daysAgo: 14 },
    { module: "verhaal", data: sanneVerhaal, done: true, daysAgo: 10 },
  ]);
  await feedback(sanne.id, [
    {
      name: "Peter",
      relation: "zakenpartner",
      answers: styleAnswers({ p: 4, v: 4, o: 3, s: 4 }, 1),
      open: {
        waardering: "Sanne denkt altijd in oplossingen. Als er iets misgaat op een project, is zij de eerste die rustig een plan maakt.",
        groei: "Meer loslaten. Het team kan veel meer dan ze ze laat doen.",
      },
    },
    {
      name: "Lisa",
      relation: "medewerker",
      answers: styleAnswers({ p: 5, v: 3, o: 2, s: 4 }, 2),
      open: {
        waardering: "Ze geeft vertrouwen en je kunt altijd bij haar terecht. Daardoor werk ik hier zo graag.",
        groei: "Beslissingen eerder delen met het team, dan hoeven we niet te raden wat de planning wordt.",
      },
    },
    {
      name: "Ahmed",
      relation: "klant",
      answers: styleAnswers({ p: 4, v: 5, o: 3, s: 4 }, 3),
      open: { waardering: "Vakmanschap en eerlijkheid. Wat ze belooft, doet ze ook.", groei: "" },
    },
    { name: "Joke", relation: "vriend", answers: styleAnswers({ p: 4, v: 4, o: 2, s: 3 }, 4) },
    { name: "Marieke", relation: "medewerker", sentDaysAgo: 9, reminders: 1 },
  ]);
  await db.insert(schema.coachAdvice).values({
    userId: sanne.id,
    authorId: coach.id,
    body: encryptJson({
      boodschap:
        "Sanne, wat een stappen heb je gezet. Je kwam binnen met het gevoel dat alles op jouw bord lag. Nu zie je zelf waar het knelt en heb je een plan dat bij je past. Blijf jezelf de ruimte geven die je je team ook gunt.",
      kracht:
        "Je bent een bouwer met een groot hart voor je mensen. Je klanten en je team vertrouwen je, en dat is geen toeval: je doet wat je zegt. Juist daardoor kun je meer loslaten dan je denkt.",
      adviezen: [
        { titel: "Houd je kantoordag heilig", tekst: "Eén vaste dag per week voor plannen, cijfers en vooruitkijken. Zet hem voor de komende drie maanden vast in je agenda en verschuif hem niet." },
        { titel: "Geef Tim de werkvoorbereiding", tekst: "Begin met één project, loop het vrijdag samen na en bouw het daarna uit. Zo krijg jij je avonden terug." },
        { titel: "Bespreek de feedback met Lisa en Peter", tekst: "Vraag naar voorbeelden bij ‘meer loslaten’ en ‘beslissingen eerder delen’. Luister vooral, en kies daarna één ding om mee te beginnen." },
      ],
    }),
    updatedAt: ago(6),
  });
  // Drie maandelijkse reflecties, zodat de pagina Reflectie en de grafiek iets laten zien.
  await db.insert(schema.reflections).values(
    [
      { days: 62, energie: 4, balans: 3, goed: "Eindelijk hulp gevraagd. Het eerste gesprek met Eva gaf meteen lucht.", geleerd: "Dat ik alles zelf wil doen, ook als dat niet hoeft.", focus: "Elke vrijdagavond werkvrij.", doelen: {} },
      { days: 32, energie: 6, balans: 5, goed: "Vier van de vijf vrijdagavonden vrij gehouden. Tim draait mee in de werkvoorbereiding.", geleerd: "Loslaten voelt eng, maar het team pakt het goed op.", focus: "Kantoordag op maandag vastzetten.", doelen: { persoon: "op-koers", ondernemer: "bijsturen", onderneming: "op-koers" } },
      { days: 3, energie: 7, balans: 6, goed: "Kantoordag staat. Twee keer per week gesport.", geleerd: "Met een vaste dag voor de cijfers zie ik eerder waar het misgaat.", focus: "Vacature werkvoorbereider plaatsen en prijzen voor standaardwerk herzien.", doelen: { persoon: "op-koers", ondernemer: "op-koers", onderneming: "bijsturen" } },
    ].map(({ days, ...data }, i, alle) => {
      // Terugkoppeling zoals de digitale coach die geeft; de laatste uitgeschreven, de eerdere uit de vaste regels.
      const analyse: ReflectieAnalyse =
        i === alle.length - 1
          ? {
              bron: "ai",
              coach: DEFAULT_COACH_NAME,
              samenvatting:
                "Je energie is in twee maanden gestegen van 4 naar 7 en je balans van 3 naar 6. De vaste kantoordag en het sporten werken. Je onderneming vraagt nu de meeste aandacht.",
              sterk: "Je houdt je kantoordag vast en geeft Tim echt ruimte, ook als het spannend voelt.",
              aandacht: "Je doel voor de onderneming staat op bijsturen, en de vacature ligt nog bij jou.",
              adviezen: [
                { titel: "Vacature deze week online", tekst: "Schrijf de vacature op je kantoordag en laat Tim meelezen. Af is beter dan perfect." },
                { titel: "Eén prijs herzien", tekst: "Begin met het standaardwerk dat je het vaakst doet. Reken het na en pas de prijs aan voor nieuwe klanten." },
                { titel: "Bescherm je sporttijden", tekst: "Ze geven je zichtbaar energie. Zet ze voor de hele maand in je agenda." },
              ],
              signaal: "let-op",
              gesprekReden: "",
              hulp: false,
            }
          : { ...analyseReflectieRegels(alle[i] as Reflectie, alle[i - 1] as Reflectie | undefined), bron: "ai", coach: DEFAULT_COACH_NAME };
      return { userId: sanne.id, body: encryptJson({ ...data, analyse }), createdAt: ago(days) };
    }),
  );
  await adoptAdvice(sanne.id, sanne.name, 2, 1);
  const doelActies = (Object.entries(sanneDoelen) as [string, DoelenData[keyof DoelenData]][]).flatMap(([p, d]) =>
    d.acties.map((titel, i) => ({ key: `doel:${p}:${i}`, title: titel, source: "doel", status: (p === "persoon" && i === 0) || (p === "ondernemer" && i === 0) ? ("klaar" as const) : ("open" as const) })),
  );
  await db.insert(schema.actions).values([
    ...doelActies.map((a) => ({ ...a, userId: sanne.id, createdAt: ago(16) })),
    { userId: sanne.id, title: "Vacature werkvoorbereider plaatsen", source: "plan", status: "bezig" as const, createdAt: ago(14) },
    { userId: sanne.id, title: "Prijzen voor standaardwerk herzien", source: "plan", createdAt: ago(14) },
    { userId: sanne.id, title: "Rooster voor de zomer bespreken met het team", source: "coach", description: encrypt("Doe dit voor half mei, dan kan iedereen plannen."), createdAt: ago(9) },
    { userId: sanne.id, title: "Tim bereidt één project voor, vrijdag samen nalopen", source: "digitale-coach", createdAt: ago(5) },
  ]);
  await db.insert(schema.notes).values([
    {
      userId: sanne.id,
      authorId: coach.id,
      body: encrypt("Fijn gesprek vandaag, Sanne. Je doelen staan scherp. Probeer de komende twee weken de kantoordag echt vast te houden, ook als het druk is. Ik ben benieuwd hoe het gaat."),
      createdAt: ago(12),
    },
    {
      userId: sanne.id,
      authorId: coach.id,
      body: encrypt("Ik zag dat je de eerste actie hebt afgevinkt, mooi! Zullen we volgende week dinsdag om 10 uur bellen?"),
      createdAt: ago(3),
    },
  ]);
  const gesprek = sanneGesprek();
  await db.insert(schema.coachMessages).values(
    gesprek.map((m, i) => ({ userId: sanne.id, seq: i + 1, role: m.role, kind: m.kind, content: encryptJson({ role: m.role, content: m.content }), createdAt: ago(5) })),
  );
  // Persoonlijke profielteksten zoals de digitale coach ze schrijft, op het profiel zoals het nu is.
  const { basis } = await profielBasis(sanne.id, sanne.name);
  const profielAi: ProfielAi = {
    basis,
    at: ago(2).toISOString(),
    teksten: {
      portret:
        "Ik ben een bouwer die het beste uit mensen haalt. Kwaliteit en integriteit zitten in alles wat ik doe, en mijn klanten komen terug omdat het klopt. Mijn team vertrouwt mij, en dat vertrouwen wil ik nu teruggeven door meer los te laten.\n\nIk sta op een kantelpunt. Het bedrijf is gegroeid, maar te veel loopt nog via mij. Ik kies ervoor om te ontwerpen en te sturen, zodat mijn team zelfstandig topwerk levert en ik tijd overhoud voor mijn gezin.",
      kernzin: "Ik bouw ruimtes waar mensen graag zijn, met een team dat zelf durft te kiezen.",
      tegel: "Vertrouwen geven is ook bouwen",
      kracht: [
        "Ik blijf rustig als er iets misgaat en maak meteen een plan",
        "Ik doe wat ik beloof, en dat merken klanten en team",
        "Ik zie vakmanschap in anderen en geef ze vertrouwen",
      ],
      letOp: [
        "Ik deel beslissingen eerder met mijn team, zodat niemand hoeft te raden",
        "Ik geef werk echt uit handen, ook als ik het zelf sneller zou doen",
        "Ik bewaak mijn vaste kantoordag, juist als het druk is",
      ],
      spiegel: "Anderen zien meer vakspecialist in mij dan ik zelf. Mijn vakmanschap valt meer op dan ik denk, en dat mag ik vaker als kracht inzetten.",
      inzichten: [
        { titel: "Kwaliteit vraagt om loslaten", tekst: "Mijn lat ligt hoog, en juist daarom houd ik veel zelf vast. Als ik mijn team mijn kwaliteitsnorm leer, kan ik loslaten zonder iets in te leveren." },
        { titel: "Familie is mijn kompas", tekst: "Mijn gezin is de reden dat ik dit doe. Elke keuze voor een vaste kantoordag of een vrije avond is een keuze voor mijn belangrijkste waarde." },
        { titel: "Energie groeit met ritme", tekst: "Sinds ik een vaste structuur heb, gaan mijn energie en balans omhoog. Ritme is voor mij geen keurslijf, maar ruimte." },
      ],
      les: "Wie vertrouwen geeft, krijgt ruimte terug.",
    },
  };
  await db.insert(schema.assessments).values({ userId: sanne.id, module: "profiel-ai", data: encryptJson(profielAi), status: "afgerond", completedAt: ago(2), updatedAt: ago(2) });

  // Mark
  await saveAll(mark.id, [
    { module: "intake", data: markIntake, done: true, daysAgo: 13 },
    { module: "profiel", data: { answers: styleAnswers({ p: 2, v: 3, o: 4, s: 5 }) }, done: true, version: PROFIEL_VERSION, daysAgo: 12 },
    { module: "quickscan", data: { answers: quickscanAnswers({ b: 3, f: 1.8, e: 2.2, g: 3.5 }) }, done: true, version: QUICKSCAN_VERSION, daysAgo: 11 },
    { module: "kernwaarden", data: markKernwaarden, done: false, daysAgo: 4 },
  ]);
  await feedback(mark.id, [
    { name: "Kees", relation: "medewerker", answers: styleAnswers({ p: 2, v: 4, o: 4, s: 5 }, 2) },
    { name: "Ingrid", relation: "partner" },
    { name: "Bas", relation: "klant" },
  ]);
  await adoptAdvice(mark.id, mark.name, 2);

  // Fatima
  await saveAll(fatima.id, [{ module: "intake", data: fatimaIntake, done: false, daysAgo: 1 }]);

  console.info("[demo] demo-accounts hersteld");
}
