import type { LikertItem } from "./likert";

/**
 * Ondernemersstijlen-profiel (eigen instrument van Energiek Ondernemen).
 *
 * Vier stijlen, elk 8 items (waarvan 1 omgekeerd gescoord). De items zijn zelf geschreven en
 * operationaliseren constructen uit openbare literatuur:
 * - Pionier: ondernemende oriëntatie, innovatie, proactiviteit en risicobereidheid
 *   (Lumpkin & Dess, 1996; Bolton & Lane, 2012) en openheid (Big Five, IPIP; Goldberg, 1999).
 * - Verbinder: extraversie en sociale vaardigheden (IPIP), netwerkgedrag van ondernemers
 *   (Baron & Markman, 2003), klant- en verkoopgerichtheid.
 * - Organisator: zorgvuldigheid (IPIP) en de managersrol (Gerber, 1995), planning en financiële sturing.
 * - Vakspecialist: de vakmansrol (Gerber, 1995; Smith, 1967: craftsman vs. opportunistic entrepreneur).
 *
 * Let op: het instrument is nog niet psychometrisch gevalideerd. Zie docs/instrumenten.md voor de
 * onderbouwing en de validatieaanpak.
 */
export const PROFIEL_VERSION = "1.0";

export const styles = {
  pionier: {
    name: "Pionier",
    tagline: "Ziet kansen, vernieuwt en durft",
    color: "#dc4d0e",
    strengths: [
      "Je ziet kansen waar anderen ze missen",
      "Je brengt vernieuwing en beweging in je bedrijf",
      "Je durft knopen door te hakken als de uitkomst onzeker is",
    ],
    pitfalls: [
      "Nieuwe ideeën kunnen het afmaken van lopende zaken in de weg zitten",
      "Je organisatie kan je tempo niet altijd bijhouden",
      "Routinewerk en administratie raken snel ondergesneeuwd",
    ],
    role: "Richting geven, vernieuwen en nieuwe markten of producten ontwikkelen, met iemand naast je die structuur bewaakt.",
  },
  verbinder: {
    name: "Verbinder",
    tagline: "Bouwt relaties, overtuigt en verkoopt",
    color: "#ee7203",
    strengths: [
      "Je legt makkelijk contact en bouwt een sterk netwerk",
      "Je voelt goed aan wat klanten nodig hebben",
      "Je enthousiasme werkt aanstekelijk voor klanten en medewerkers",
    ],
    pitfalls: [
      "Je zegt snel ja, ook als het eigenlijk niet past",
      "Afspraken en opvolging lopen soms achter op je beloftes",
      "Prijs en marge kunnen het onderspit delven tegenover de relatie",
    ],
    role: "Het gezicht naar buiten: klanten, partners en netwerk, met heldere afspraken over levering en opvolging.",
  },
  organisator: {
    name: "Organisator",
    tagline: "Brengt structuur, overzicht en grip",
    color: "#f5a400",
    strengths: [
      "Je hebt overzicht en grip op cijfers en planning",
      "Je stuurt op doelen en maakt afspraken concreet",
      "Je bouwt processen waardoor het bedrijf ook zonder jou draait",
    ],
    pitfalls: [
      "Te veel controle kan initiatief van anderen remmen",
      "Kansen die niet in de planning passen schuif je soms te snel opzij",
      "Je kunt verzanden in details en analyses",
    ],
    role: "Sturing, financiën en organisatie inrichten, met ruimte voor vernieuwing van anderen.",
  },
  vakspecialist: {
    name: "Vakspecialist",
    tagline: "Levert kwaliteit vanuit vakmanschap",
    color: "#bd3418",
    strengths: [
      "Klanten kiezen voor je vanwege je deskundigheid",
      "Je levert kwaliteit en bent trots op je werk",
      "Je blijft je ontwikkelen in je vak",
    ],
    pitfalls: [
      "Je doet veel zelf, omdat het dan goed gaat, en wordt zo de bottleneck",
      "Ondernemerstaken als verkoop, cijfers en personeel schuiven naar achteren",
      "Je werkt in je bedrijf in plaats van aan je bedrijf",
    ],
    role: "Inhoudelijk vakmanschap en kwaliteitsbewaking, met ondersteuning voor bedrijfsvoering en verkoop.",
  },
} as const;

export type StyleKey = keyof typeof styles;
export const styleKeys = Object.keys(styles) as StyleKey[];

const item = (id: string, scale: StyleKey, self: string, other: string, reverse = false): LikertItem => ({
  id,
  scale,
  self,
  other,
  reverse,
});

export const profielItems: LikertItem[] = [
  item("p1", "pionier", "Ik zie sneller dan anderen nieuwe kansen in de markt.", "Ziet sneller dan anderen nieuwe kansen in de markt."),
  item("p2", "pionier", "Ik krijg energie van het opstarten van nieuwe initiatieven.", "Krijgt energie van het opstarten van nieuwe initiatieven."),
  item("p3", "pionier", "Ik durf beslissingen te nemen, ook als de uitkomst onzeker is.", "Durft beslissingen te nemen, ook als de uitkomst onzeker is."),
  item("p4", "pionier", "Ik bedenk graag nieuwe producten, diensten of werkwijzen.", "Bedenkt graag nieuwe producten, diensten of werkwijzen."),
  item("p5", "pionier", "Ik loop vooruit op ontwikkelingen in plaats van af te wachten.", "Loopt vooruit op ontwikkelingen in plaats van af te wachten."),
  item("p6", "pionier", "Ik heb een duidelijk beeld van waar mijn bedrijf over een paar jaar staat.", "Heeft een duidelijk beeld van waar het bedrijf over een paar jaar staat."),
  item("p7", "pionier", "Ik neem bewust risico's als ik er een kans in zie.", "Neemt bewust risico's als er een kans in zit."),
  item("p8", "pionier", "Ik houd het liefst vast aan wat zich al bewezen heeft.", "Houdt het liefst vast aan wat zich al bewezen heeft.", true),

  item("v1", "verbinder", "Ik leg gemakkelijk contact met nieuwe mensen.", "Legt gemakkelijk contact met nieuwe mensen."),
  item("v2", "verbinder", "Ik vind het leuk om klanten te overtuigen van mijn aanbod.", "Vindt het leuk om klanten te overtuigen van het aanbod."),
  item("v3", "verbinder", "Ik investeer bewust in mijn zakelijke netwerk.", "Investeert bewust in een zakelijk netwerk."),
  item("v4", "verbinder", "Ik voel goed aan wat een klant nodig heeft.", "Voelt goed aan wat een klant nodig heeft."),
  item("v5", "verbinder", "Ik vertel met enthousiasme over mijn bedrijf.", "Vertelt met enthousiasme over het bedrijf."),
  item("v6", "verbinder", "Ik onderhandel graag over prijs en voorwaarden.", "Onderhandelt graag over prijs en voorwaarden."),
  item("v7", "verbinder", "Ik haal energie uit het samenwerken met anderen.", "Haalt energie uit het samenwerken met anderen."),
  item("v8", "verbinder", "Acquisitie is iets wat ik liever uitstel.", "Stelt acquisitie liever uit.", true),

  item("o1", "organisator", "Ik werk met een planning en houd me daaraan.", "Werkt met een planning en houdt zich daaraan."),
  item("o2", "organisator", "Ik heb op elk moment een goed beeld van mijn cijfers.", "Heeft op elk moment een goed beeld van de cijfers."),
  item("o3", "organisator", "Ik leg afspraken en werkwijzen vast, zodat anderen weten wat er verwacht wordt.", "Legt afspraken en werkwijzen vast, zodat anderen weten wat er verwacht wordt."),
  item("o4", "organisator", "Ik stuur actief op doelen en resultaten.", "Stuurt actief op doelen en resultaten."),
  item("o5", "organisator", "Ik draag taken over en houd bij of ze goed worden uitgevoerd.", "Draagt taken over en houdt bij of ze goed worden uitgevoerd."),
  item("o6", "organisator", "Ik baseer beslissingen op feiten en analyses.", "Baseert beslissingen op feiten en analyses."),
  item("o7", "organisator", "Ik zorg dat werkprocessen in mijn bedrijf efficiënt verlopen.", "Zorgt dat werkprocessen in het bedrijf efficiënt verlopen."),
  item("o8", "organisator", "Mijn administratie loopt vaak achter.", "Heeft vaak een achterstand in de administratie.", true),

  item("s1", "vakspecialist", "Ik ben trots op mijn vakmanschap.", "Is trots op het eigen vakmanschap."),
  item("s2", "vakspecialist", "Ik doe het inhoudelijke werk het liefst zelf.", "Doet het inhoudelijke werk het liefst zelf."),
  item("s3", "vakspecialist", "Ik blijf me voortdurend verdiepen in mijn vak.", "Blijft zich voortdurend verdiepen in het vak."),
  item("s4", "vakspecialist", "Klanten komen bij mij vanwege mijn deskundigheid.", "Klanten komen vanwege de deskundigheid."),
  item("s5", "vakspecialist", "Ik stel hoge eisen aan de kwaliteit van mijn werk.", "Stelt hoge eisen aan de kwaliteit van het werk."),
  item("s6", "vakspecialist", "Ik geef werk moeilijk uit handen, omdat het dan minder goed wordt.", "Geeft werk moeilijk uit handen."),
  item("s7", "vakspecialist", "Ik voel me het prettigst als ik met mijn vak bezig ben, niet met het bedrijf eromheen.", "Voelt zich het prettigst bij het vak, niet bij het bedrijf eromheen."),
  item("s8", "vakspecialist", "Inhoudelijk vakwerk vind ik minder belangrijk dan het runnen van het bedrijf.", "Vindt inhoudelijk vakwerk minder belangrijk dan het runnen van het bedrijf.", true),
];

export type ProfielResult = { scores: Record<StyleKey, number>; dominant: StyleKey; secondary: StyleKey };

export function profielResult(scores: Record<string, number>): ProfielResult {
  const sorted = [...styleKeys].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
  return { scores: scores as Record<StyleKey, number>, dominant: sorted[0], secondary: sorted[1] };
}
