// Adviesmotor: vertaalt de uitkomsten van alle analyse-stappen naar een persoonlijk advies met
// concrete actiepunten. Regelgebaseerd en deterministisch, zodat advies uitlegbaar is en de coach
// precies kan zien waarom een actie wordt voorgesteld.

import type { IntakeData } from "./instruments/intake";
import { dimensionBalance, dimensions, type Dimension, type KernwaardenData } from "./instruments/kernwaarden";
import type { PlanData } from "./instruments/plan";
import { styleKeys, styles, type ProfielResult, type StyleKey } from "./instruments/profiel";
import { qsThemeKeys, qsThemes, signal, type QsTheme, type Signal } from "./instruments/quickscan";

export type AdviceAction = {
  key: string;
  title: string;
  why: string;
  steps: string[];
  category: string;
  priority: 1 | 2 | 3; // 1 = eerst oppakken
};

export type AnalysisInput = {
  name: string;
  intake: IntakeData | null;
  profiel: ProfielResult | null;
  quickscan: Record<QsTheme, number> | null;
  feedback: { respondents: number; scores: Record<StyleKey, number> | null };
  kernwaarden: KernwaardenData | null;
  plan: PlanData | null;
};

export type Insight = { title: string; text: string };

export type Report = {
  summary: string[];
  insights: Insight[];
  actions: AdviceAction[];
  nextSteps: { label: string; href: string }[];
  gaps: { style: StyleKey; self: number; others: number; diff: number }[];
  valueBalance: Record<Dimension, number> | null;
  completeness: number;
};

export const MIN_FEEDBACK = 3;

const themeActions: Record<QsTheme, Record<"rood" | "oranje", AdviceAction[]>> = {
  balans: {
    rood: [
      {
        key: "balans-thuisfront",
        title: "Voer een keukentafelgesprek met je thuisfront",
        why: "Je QuickScan laat zien dat je werk veel ruimte inneemt in je privéleven. Steun van thuis is een van de belangrijkste buffers voor ondernemers.",
        steps: [
          "Plan deze week een rustig moment met je partner of naasten",
          "Vertel eerlijk wat er speelt in je bedrijf en wat het met je doet",
          "Vraag wat zij van jou nodig hebben, en spreek samen twee concrete afspraken af",
        ],
        category: "Balans",
        priority: 1,
      },
      {
        key: "balans-stoptijd",
        title: "Stel een vaste stoptijd in en houd die vier weken vol",
        why: "Grenzen tussen werk en privé geven herstel. Zonder vaste stoptijd loopt het werk altijd door.",
        steps: [
          "Kies een stoptijd die realistisch is, bijvoorbeeld 18.30 uur",
          "Zet meldingen van mail en apps daarna uit",
          "Schrijf aan het eind van de dag de drie taken voor morgen op, zodat je hoofd leeg is",
        ],
        category: "Balans",
        priority: 1,
      },
    ],
    oranje: [
      {
        key: "balans-vrijemomenten",
        title: "Plan vaste vrije momenten in je agenda",
        why: "Wat niet in de agenda staat, schuift. Door vrije tijd te plannen, krijgt die dezelfde status als een klantafspraak.",
        steps: [
          "Blok twee avonden en één dag per week als 'niet beschikbaar'",
          "Plan één activiteit per week die je energie geeft, zoals sport of een hobby",
          "Evalueer na vier weken wat werkte",
        ],
        category: "Balans",
        priority: 2,
      },
    ],
  },
  financien: {
    rood: [
      {
        key: "fin-liquiditeit",
        title: "Maak een liquiditeitsprognose voor de komende 13 weken",
        why: "Financiële zorgen kosten veel energie. Overzicht over wat er binnenkomt en uitgaat, geeft rust en maakt keuzes mogelijk.",
        steps: [
          "Zet per week alle verwachte inkomsten en uitgaven op een rij",
          "Markeer de weken waarin het krap wordt",
          "Bespreek binnen twee weken de prognose met je boekhouder of coach",
        ],
        category: "Financiën",
        priority: 1,
      },
      {
        key: "fin-kostprijs",
        title: "Bereken je kostprijs en marge per product of dienst",
        why: "Pas als je weet wat je echt verdient, kun je bijsturen op prijs, aanbod of kosten.",
        steps: [
          "Neem je drie belangrijkste producten of diensten",
          "Reken alle kosten mee, ook je eigen uren tegen een reëel uurtarief",
          "Bepaal waar je prijs omhoog moet of waar je mee stopt",
        ],
        category: "Financiën",
        priority: 1,
      },
    ],
    oranje: [
      {
        key: "fin-maandcijfers",
        title: "Plan een vast maandmoment voor je cijfers",
        why: "Regelmatig naar je cijfers kijken voorkomt verrassingen en geeft grip.",
        steps: [
          "Kies een vaste dag in de maand, bijvoorbeeld de eerste maandag",
          "Bekijk omzet, marge, openstaande facturen en banksaldo",
          "Noteer één beslissing die je op basis van de cijfers neemt",
        ],
        category: "Financiën",
        priority: 2,
      },
    ],
  },
  energie: {
    rood: [
      {
        key: "energie-coach",
        title: "Bespreek je energie op korte termijn met je coach",
        why: "Je geeft aan dat je weinig energie hebt of leegloopt. Dat verdient aandacht, voordat het erger wordt. Heb je lichamelijke of psychische klachten? Bespreek die dan ook met je huisarts.",
        steps: [
          "Plan deze week een gesprek met je coach",
          "Schrijf vooraf op wanneer je het meest en het minst energie had",
          "Bespreek wat je tijdelijk kunt loslaten of overdragen",
        ],
        category: "Energie",
        priority: 1,
      },
      {
        key: "energie-logboek",
        title: "Houd twee weken een energielogboek bij",
        why: "Inzicht in wat je energie geeft en kost, is de basis om bewuster te kiezen.",
        steps: [
          "Noteer dagelijks drie activiteiten die energie gaven en drie die energie kostten",
          "Zoek na twee weken naar patronen",
          "Kies één energievreter die je gaat schrappen, uitbesteden of anders aanpakt",
        ],
        category: "Energie",
        priority: 1,
      },
    ],
    oranje: [
      {
        key: "energie-herstel",
        title: "Plan dagelijks een kort herstelmoment",
        why: "Kleine, vaste pauzes helpen om energie op peil te houden.",
        steps: [
          "Plan een pauze van minimaal 20 minuten buiten de werkplek",
          "Wandel of beweeg, liefst buiten",
          "Merk na twee weken op wat het met je energie doet",
        ],
        category: "Energie",
        priority: 2,
      },
    ],
  },
  grip: {
    rood: [
      {
        key: "grip-weekstart",
        title: "Begin elke week met een weekstart van 30 minuten",
        why: "Je ervaart weinig regie. Een vast planningsmoment helpt om zelf te bepalen waar je tijd naartoe gaat.",
        steps: [
          "Kies elke maandagochtend je drie belangrijkste resultaten voor de week",
          "Plan daar vaste blokken voor in je agenda, vóór de rest",
          "Kijk vrijdag terug: wat lukte, wat niet en waarom?",
        ],
        category: "Grip",
        priority: 1,
      },
      {
        key: "grip-delegeren",
        title: "Maak een lijst van taken die je kunt overdragen",
        why: "Als te veel van jou afhangt, word je de bottleneck van je eigen bedrijf.",
        steps: [
          "Schrijf een week lang alles op wat je doet",
          "Markeer wat alleen jij kunt doen en wat een ander kan doen",
          "Draag deze maand de eerste twee taken over, met duidelijke afspraken",
        ],
        category: "Grip",
        priority: 1,
      },
    ],
    oranje: [
      {
        key: "grip-focusblok",
        title: "Plan dagelijks een focusblok zonder onderbrekingen",
        why: "De waan van de dag krijgt minder kans als je vaste momenten hebt voor belangrijk werk.",
        steps: [
          "Reserveer elke ochtend 90 minuten voor je belangrijkste taak",
          "Zet telefoon en mail uit tijdens dat blok",
          "Laat je team weten wanneer je wel bereikbaar bent",
        ],
        category: "Grip",
        priority: 2,
      },
    ],
  },
};

const styleActions: Record<StyleKey, AdviceAction> = {
  pionier: {
    key: "stijl-pionier",
    title: "Kies maximaal drie initiatieven per kwartaal",
    why: "Als Pionier zie je volop kansen. Focus voorkomt dat je energie en die van je organisatie versnippert.",
    steps: [
      "Zet al je lopende ideeën en projecten op een rij",
      "Kies er drie die het meest bijdragen aan je visie",
      "Parkeer de rest bewust op een ideeënlijst voor volgend kwartaal",
    ],
    category: "Rol",
    priority: 2,
  },
  verbinder: {
    key: "stijl-verbinder",
    title: "Leg na elk klantgesprek de afspraken vast",
    why: "Als Verbinder bouw je sterke relaties. Heldere afspraken zorgen dat je beloftes ook waargemaakt worden, tegen een gezonde prijs.",
    steps: [
      "Stuur binnen 24 uur een korte bevestiging met afspraken, prijs en planning",
      "Toets elk nieuw verzoek aan je marge voordat je ja zegt",
      "Plan een vast moment per week voor opvolging",
    ],
    category: "Rol",
    priority: 2,
  },
  organisator: {
    key: "stijl-organisator",
    title: "Plan elk kwartaal een kansensessie",
    why: "Als Organisator heb je grip en overzicht. Een vast moment voor vernieuwing voorkomt dat je bedrijf stil komt te staan.",
    steps: [
      "Plan een halve dag per kwartaal buiten de dagelijkse drukte",
      "Nodig iemand uit met een frisse blik, zoals een klant, medewerker of collega-ondernemer",
      "Kies één kans die je het komende kwartaal uitprobeert",
    ],
    category: "Rol",
    priority: 2,
  },
  vakspecialist: {
    key: "stijl-vakspecialist",
    title: "Plan wekelijks twee uur om aan je bedrijf te werken",
    why: "Als Vakspecialist werk je vooral ín je bedrijf. Vaste tijd voor ondernemerstaken voorkomt dat verkoop, cijfers en strategie blijven liggen.",
    steps: [
      "Blok elke week een vast moment van twee uur",
      "Wissel af tussen cijfers, klanten werven en vooruitkijken",
      "Houd bij wat het oplevert",
    ],
    category: "Rol",
    priority: 2,
  },
};

const weakStyleActions: Partial<Record<StyleKey, AdviceAction>> = {
  organisator: {
    key: "aanvulling-organisator",
    title: "Organiseer structuur naast je",
    why: "Plannen, administratie en sturing liggen je minder. Dat is geen probleem, zolang iemand anders het oppakt.",
    steps: [
      "Bepaal welke organisatorische taken je het meeste kosten",
      "Onderzoek of een boekhouder, office manager of virtuele assistent dit kan oppakken",
      "Spreek een vast maandelijks overleg af om de voortgang te volgen",
    ],
    category: "Rol",
    priority: 2,
  },
  verbinder: {
    key: "aanvulling-verbinder",
    title: "Maak acquisitie klein en vast",
    why: "Klanten werven geeft je weinig energie. Een kleine, vaste routine werkt beter dan af en toe een grote inspanning.",
    steps: [
      "Neem elke week contact op met twee bestaande klanten of relaties",
      "Vraag tevreden klanten actief om een aanbeveling",
      "Overweeg om verkoop deels te beleggen bij iemand die dit wel energie geeft",
    ],
    category: "Rol",
    priority: 3,
  },
  pionier: {
    key: "aanvulling-pionier",
    title: "Kijk elk halfjaar bewust vooruit",
    why: "Vernieuwing heeft bij jou minder vanzelf de aandacht. Een vast moment voorkomt dat je bedrijf ongemerkt achterop raakt.",
    steps: [
      "Plan twee keer per jaar een middag om je markt en klanten te verkennen",
      "Vraag drie klanten wat ze in de toekomst van je verwachten",
      "Kies één verbetering die je het komende halfjaar doorvoert",
    ],
    category: "Rol",
    priority: 3,
  },
};

function avg(nums: number[]) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

export function buildReport(input: AnalysisInput): Report {
  const { intake, profiel, quickscan, feedback, kernwaarden, plan } = input;
  const actions: AdviceAction[] = [];
  const insights: Insight[] = [];
  const summary: string[] = [];
  const add = (a?: AdviceAction) => a && !actions.some((x) => x.key === a.key) && actions.push(a);

  const hasStaff = intake?.medewerkers && intake.medewerkers !== "0";
  const hours = Number.parseInt(intake?.urenPerWeek ?? "", 10);

  // 1. Profiel
  if (profiel) {
    const d = styles[profiel.dominant];
    const s = styles[profiel.secondary];
    summary.push(
      `Je bent vooral een ${d.name.toLowerCase()} (${d.tagline.toLowerCase()}), met een sterke ${s.name.toLowerCase()}-kant.`,
    );
    insights.push({ title: "Rol die bij je past", text: d.role });
    add(styleActions[profiel.dominant]);

    const weakest = [...styleKeys].sort((a, b) => profiel.scores[a] - profiel.scores[b])[0];
    if (profiel.scores[weakest] < 45) add(weakStyleActions[weakest]);

    if (hasStaff && profiel.dominant === "vakspecialist") {
      add({
        key: "team-vaktaak",
        title: "Draag elke maand één vaktaak over aan je team",
        why: "Je hebt medewerkers, maar doet het vakwerk het liefst zelf. Door bewust over te dragen, krijg je ruimte voor ondernemerschap en groeit je team.",
        steps: [
          "Kies een taak die een medewerker met uitleg kan overnemen",
          "Leg vast wat 'goed' is, en plan een kort evaluatiemoment",
          "Accepteer dat het in het begin anders gaat dan jij het zou doen",
        ],
        category: "Team",
        priority: 2,
      });
    }
  }

  // 2. QuickScan
  if (quickscan) {
    const sorted = [...qsThemeKeys].sort((a, b) => quickscan[a] - quickscan[b]);
    const weakest = sorted[0];
    const strongest = sorted[sorted.length - 1];
    const sig = (t: QsTheme): Signal => signal(quickscan[t]);
    if (sig(weakest) === "groen") {
      summary.push("Je QuickScan laat op alle thema's een gezond beeld zien. Mooi, en een goede basis om verder te bouwen.");
    } else {
      summary.push(
        `Op het gebied van ${qsThemes[strongest].name.toLowerCase()} gaat het goed. ${qsThemes[weakest].name} vraagt nu de meeste aandacht.`,
      );
    }
    for (const t of sorted) {
      const s = sig(t);
      if (s === "rood") themeActions[t].rood.forEach(add);
      if (s === "oranje") add(themeActions[t].oranje[0]);
    }
  }

  if (Number.isFinite(hours) && hours >= 55) {
    insights.push({
      title: "Je werkweek",
      text: `Je werkt zo'n ${hours} uur per week. Langdurig meer dan 55 uur werken hangt samen met minder herstel en meer gezondheidsrisico's. Kijk samen met je coach waar ruimte zit.`,
    });
    if (!quickscan || signal(quickscan.balans) !== "rood") add(themeActions.balans.oranje[0]);
  }

  // 3. 360° feedback
  const gaps: Report["gaps"] = [];
  if (profiel && feedback.scores && feedback.respondents >= MIN_FEEDBACK) {
    for (const k of styleKeys) {
      const diff = feedback.scores[k] - profiel.scores[k];
      gaps.push({ style: k, self: profiel.scores[k], others: feedback.scores[k], diff });
    }
    const biggest = [...gaps].sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];
    if (Math.abs(biggest.diff) >= 15) {
      const name = styles[biggest.style].name;
      insights.push({
        title: "Spiegel van je omgeving",
        text:
          biggest.diff > 0
            ? `Anderen zien meer ${name.toLowerCase()} in jou dan jijzelf. Misschien onderschat je deze kwaliteit.`
            : `Jij ziet jezelf meer als ${name.toLowerCase()} dan anderen doen. Laat je deze kwaliteit genoeg zien?`,
      });
      add({
        key: "360-gesprek",
        title: "Bespreek de verschillen met je feedbackgevers",
        why: "De grootste waarde van 360° feedback zit in het gesprek over de verschillen.",
        steps: [
          `Kies één of twee feedbackgevers en vraag naar voorbeelden bij '${name}'`,
          "Luister vooral, zonder te verdedigen",
          "Schrijf op wat je ermee wilt doen",
        ],
        category: "Spiegel",
        priority: 2,
      });
    } else {
      insights.push({
        title: "Spiegel van je omgeving",
        text: "Je omgeving ziet je ongeveer zoals je jezelf ziet. Je zelfbeeld is realistisch, een sterke basis voor ontwikkeling.",
      });
    }
  }

  // 4. Kernwaarden
  let valueBalance: Report["valueBalance"] = null;
  if (kernwaarden && kernwaarden.core.length) {
    valueBalance = dimensionBalance(kernwaarden.core);
    const top = (Object.keys(valueBalance) as Dimension[]).sort((a, b) => valueBalance![b] - valueBalance![a])[0];
    summary.push(
      `Je kernwaarden (${kernwaarden.core.slice(0, 3).join(", ").toLowerCase()}) vormen je kompas. Ze leggen de nadruk op ${dimensions[top].text.toLowerCase()}.`,
    );
    add({
      key: "kompas-toets",
      title: "Toets je belangrijkste beslissing van deze maand aan je kompas",
      why: "Kernwaarden geven pas energie als je ze gebruikt bij echte keuzes.",
      steps: [
        "Kies een beslissing die je deze maand moet nemen",
        "Loop je kernwaarden langs: welke optie past het best?",
        "Merk op wat dit doet met hoe zeker je je voelt over de keuze",
      ],
      category: "Kernwaarden",
      priority: 3,
    });
    if (profiel?.dominant === "pionier" && valueBalance.behoud > valueBalance.openheid) {
      insights.push({
        title: "Spanning tussen stijl en waarden",
        text: "Je ondernemersstijl is vernieuwend, terwijl je waarden ook zekerheid en stabiliteit belangrijk vinden. Die spanning kan energie kosten. Bespreek met je coach hoe je beide een plek geeft.",
      });
    }
  }

  // 5. Plan
  if (plan) {
    const filled = Object.values(plan).filter((v) => v.trim().length > 10).length;
    if (filled < 6) {
      insights.push({
        title: "Je Persoonlijk Ondernemers Plan",
        text: `Je hebt ${filled} van de 6 onderdelen ingevuld. Een compleet plan helpt om keuzes te maken en vol te houden.`,
      });
    }
  }

  actions.sort((a, b) => a.priority - b.priority);

  const nextSteps: Report["nextSteps"] = [];
  if (!intake) nextSteps.push({ label: "Vertel over jezelf en je bedrijf", href: "/portal/intake" });
  if (!profiel) nextSteps.push({ label: "Vul je Ondernemersstijlen-profiel in", href: "/portal/profiel" });
  if (!quickscan) nextSteps.push({ label: "Doe de QuickScan", href: "/portal/quickscan" });
  if (!kernwaarden) nextSteps.push({ label: "Bepaal je kernwaarden en kompas", href: "/portal/kernwaarden" });
  if (profiel && feedback.respondents < MIN_FEEDBACK)
    nextSteps.push({ label: "Vraag 360° feedback aan", href: "/portal/feedback" });
  if (!plan) nextSteps.push({ label: "Schrijf je Persoonlijk Ondernemers Plan", href: "/portal/plan" });

  const parts = [intake, profiel, quickscan, kernwaarden, plan, feedback.respondents >= MIN_FEEDBACK ? 1 : null];
  const completeness = Math.round((parts.filter(Boolean).length / parts.length) * 100);

  return { summary, insights, actions, nextSteps, gaps, valueBalance, completeness };
}

export const averageScores = (list: Record<string, number>[]) =>
  Object.fromEntries(styleKeys.map((k) => [k, Math.round(avg(list.map((s) => s[k] ?? 0)))])) as Record<StyleKey, number>;
