// Centrale site-instellingen en content.
// Teksten zijn gebaseerd op de bestaande website en portal van Energiek Ondernemen.

export const site = {
  name: "Energiek Ondernemen",
  domain: "energiekondernemen.nl",
  url: "https://energiekondernemen.nl",
  tagline: "Weer op de rit, met energie en plezier in ondernemen.",
  description:
    "Energiek Ondernemen is een landelijk netwerk van ervaren ondernemerscoaches, gespecialiseerd in het begeleiden van ondernemers die in een dip zitten of (gedeeltelijk) arbeidsongeschikt zijn.",
  portalUrl: "https://portal.energiekondernemen.nl/",
  contact: {
    email: "info@energiekondernemen.nl",
    phone: "06 - 295 066 57",
    phoneHref: "+31629506657",
  },
};

export const nav = [
  { href: "/themas", label: "Thema's" },
  { href: "/instrumenten", label: "Instrumenten" },
  { href: "/werkwijze-en-resultaten", label: "Werkwijze en resultaten" },
  { href: "/contact", label: "Contact" },
];

export const stats = [
  { value: "5.000+", label: "ondernemers weer op de rit geholpen" },
  { value: "80%+", label: "gaat na een dip of arbeidsongeschiktheid weer aan de slag" },
  { value: "86%", label: "realiseert de eigen doelen met onze coaching" },
];

export const testimonials = [
  "Coaching heeft mij een aantal eye-openers opgeleverd. Ik zie nu in dat managen echt iets anders is dan ondernemen en dat ik dat aan anderen moet overlaten. Zonder frustraties en met meer energie kijk ik weer positief naar de toekomst.",
  "Met een ervaren ondernemer als sparringpartner heb ik heldere keuzes en doelstellingen kunnen maken. Ik weet eindelijk wat ik wil met mijn kantoor en wat ikzelf belangrijk vind. Na mijn herstel pak ik mijn zaken nu anders aan.",
  "Heel waardevol om erachter te komen dat ik veel dingen vooral deed om niet afgewezen te worden. Met veel stress en werkdruk als gevolg. Met vallen en opstaan weet ik nu waar mijn toegevoegde waarde ligt en hoe ik die inzet.",
];

export type Theme = {
  slug: string;
  title: string;
  intro: string;
  icon: "balance" | "coins" | "heart" | "compass";
  questions: { q: string; a: string }[];
};

export const themes: Theme[] = [
  {
    slug: "balans-werk-prive",
    title: "Balans tussen werk en privé",
    intro: "Lange dagen, een thuisfront dat begint te mokken en te weinig ontspanning. Hoe krijg je de regie terug?",
    icon: "balance",
    questions: [
      {
        q: "Hoe ervaar je jouw ondernemerschap?",
        a: "Je vervult veel rollen en er worden veel kwaliteiten van je gevraagd. Als je de rol vervult die bij je past, neemt jouw ondernemersgeluk toe of komt het terug.",
      },
      {
        q: "Heb je de regie in handen?",
        a: "Het gevoel dat je de regie kwijt bent maakt onrustig en onzeker. Waar komt dit vandaan, en wat is jouw eigen aandeel hierin?",
      },
      {
        q: "Steunt het thuisfront jou als ondernemer?",
        a: "Moet je thuis steeds in de verdediging over je werk? Hoe zorg je dat het thuisfront je blijft steunen en begrip houdt voor je situatie?",
      },
      {
        q: "Ben jij de baas over je eigen agenda?",
        a: "Alles is geregeld voor morgen, en binnen een uur neemt de waan van de dag het over. Is dat nodig, of kan het anders?",
      },
      {
        q: "Heb je nog plezier in het ondernemen?",
        a: "Klopt de realiteit van nu nog met het plan van toen? Geeft ondernemen je nog energie, of trekt het je batterij leeg?",
      },
    ],
  },
  {
    slug: "geld-nodig",
    title: "Geld nodig",
    intro: "Investeren, financieren, meer risico nemen. Past dat bij jou, en is je bedrijf er klaar voor?",
    icon: "coins",
    questions: [
      {
        q: "Past dit bij jouw ondernemerschap?",
        a: "Wat doet investeren en risico nemen met jou en je privéomgeving? Welke vorm past bij jouw kwaliteiten en persoonskenmerken?",
      },
      {
        q: "Hoe maak je de juiste financieringskeuze?",
        a: "Een goede doorrekening waarin alles wordt meegenomen bepaalt het succes van je aanvraag, en het gevoel dat jij er zelf bij hebt.",
      },
      {
        q: "Is je bedrijf er klaar voor?",
        a: "Zijn je mensen, middelen, structuur en je marketing- en verkoopaanpak klaar voor een succesvolle uitvoering?",
      },
      {
        q: "Heb je een financieel plan?",
        a: "Kun je de verplichtingen die je aangaat nakomen op basis van realistische vooruitzichten? En hoe ga je dat volgen?",
      },
      {
        q: "Wat betekent dit voor je privésituatie?",
        a: "Ingrijpende besluiten hebben gevolgen voor privé. Voorkom dat je er alleen voor komt te staan.",
      },
    ],
  },
  {
    slug: "gezond-ondernemen",
    title: "Gezond ondernemen",
    intro: "Een APK voor jezelf en je bedrijf. Heb je de juiste rol, voldoende rendement en grip op je cijfers?",
    icon: "heart",
    questions: [
      {
        q: "Welke rol past bij jou?",
        a: "Door omstandigheden vervul je misschien een rol die je niet voor ogen had. Welke rol past beter en haalt jouw meerwaarde naar boven?",
      },
      {
        q: "Heb je voldoende rendement?",
        a: "Wat verdien je echt aan je activiteiten als je alles eerlijk doorrekent? En kun je een potje opbouwen voor de volgende stap?",
      },
      {
        q: "Werk je met de juiste mensen samen?",
        a: "Samenwerken moet het makkelijker maken. Is dat zo, of ligt er alleen maar meer op jouw bordje?",
      },
      {
        q: "Is jouw bedrijf onderscheidend genoeg?",
        a: "Prijs is belangrijk, maar waarom kiest de klant echt voor jou? En wat is daarin de rol van jouw aanpak, je mensen en jezelf?",
      },
      {
        q: "Heb je grip op je cijfers?",
        a: "Ontwikkelt je bedrijf zich zoals je voor ogen had, en weet je waar het in de toekomst naartoe gaat?",
      },
    ],
  },
  {
    slug: "meer-grip-en-controle",
    title: "Meer grip en controle",
    intro: "Het gevoel dat je de regie kwijt raakt, of dat juist alles van jou afhangt. Hoe krijg je rust en overzicht?",
    icon: "compass",
    questions: [
      {
        q: "Wat is je rol als ondernemer hierin?",
        a: "Waar komt het gevoel vandaan dat je de regie kwijt bent, of dat alles van jou afhangt? En wat kun je eraan doen?",
      },
      {
        q: "Hoe bepaal jij jouw prioriteiten?",
        a: "Alles vraagt steeds om aandacht. Hoe organiseer je dit zodat er de broodnodige rust ontstaat?",
      },
      {
        q: "Heb je voldoende overzicht?",
        a: "Het gevoel dat je niet weet waar je financieel staat zorgt voor onrust. Maak je je terecht zorgen, of mis je het overzicht?",
      },
      {
        q: "Wie is de baas?",
        a: "De klant is koning, maar is dat te ver doorgevoerd? Bepaal je zelf nog wat er gebeurt?",
      },
      {
        q: "Past leidinggeven bij je?",
        a: "Leidinggeven vraagt andere kwaliteiten dan vakmanschap of ondernemen. Hoe zit dat bij jou?",
      },
    ],
  },
];

export type Instrument = {
  slug: string;
  title: string;
  short: string;
  body: string[];
  benefits: string[];
};

export const instruments: Instrument[] = [
  {
    slug: "ondernemersprofiel",
    title: "OndernemersProfiel",
    short: "Ontdek wat voor type ondernemer je bent en waar jouw kracht ligt.",
    body: [
      "Het OndernemersProfiel is gebaseerd op wetenschappelijk onderzoek en ontwikkeld door Dr. Martijn Driessen van Entrepreneur Consultancy. Martijn Driessen is gepromoveerd bij Prof. P.S. Zwart, hoogleraar Economie van het MKB van de Rijksuniversiteit Groningen.",
      "Je denkstijl beïnvloedt je gedrag en dus ook de wijze waarop je onderneemt. Op basis van het model van Ned Herrmann (1996) zijn vier ondernemersdenkstijlen gedefinieerd: Pionier, Verkoper, Manager en Vakman. Iedereen heeft alle denkstijlen in zich, maar één voert meestal de boventoon.",
      "Een uitgebreide, wetenschappelijk onderbouwde vragenlijst (ca. 130 vragen, 15 tot 20 minuten) brengt jouw sterke en minder sterke eigenschappen en denkstijlen in kaart. Je ontvangt een uitgebreid rapport, dat in een persoonlijk gesprek wordt toegelicht door een gecertificeerde coach.",
    ],
    benefits: [
      "Inzicht in je sterke en minder sterke ondernemerskwaliteiten en hun invloed op je bedrijfsvoering",
      "Een beeld van hoe je vanuit je natuurlijke ondernemerschap het meest van waarde bent voor je bedrijf",
      "Welke taak- en rolverdeling het beste bij jou past, gezien je ambities en de fase van je bedrijf",
      "Beter in je ondernemersvel, door je te richten op waar je goed in bent",
    ],
  },
  {
    slug: "360-feedback",
    title: "360° feedback",
    short: "Een spiegelbeeld van jouw ondernemerschap, door de ogen van anderen.",
    body: [
      "Je nodigt drie mensen uit je zakelijke en/of privénetwerk uit. Zij vullen het OndernemersProfiel over jou in. Zo ontstaat een spiegelbeeld van jouw ondernemerschap en zie je hoe anderen het beleven.",
    ],
    benefits: [
      "Inzicht in wat je omgeving als je sterke en minder sterke ondernemerskwaliteiten ziet",
      "Een beeld van de meerwaarde die anderen in jou zien, als ondernemer of in je partnerrol",
      "Extra waardevol als samenwerkende partners dit over elkaar invullen",
    ],
  },
  {
    slug: "kernwaarden",
    title: "Kernwaarden en persoonlijk kompas",
    short: "Volg jouw innerlijke kompas: weet wat je echt belangrijk vindt.",
    body: [
      "Je kiest de kernwaarden die het meest bij je passen en beschrijft wat ze voor jou betekenen. Samen leggen ze de kaders voor je doen en laten, zakelijk en privé.",
      "In je persoonlijke kompas leg je vast hoe je jouw kernwaarden in je dagelijks leven tot uiting wilt brengen. Een leidraad om keuzes aan te toetsen, je grenzen te bewaken en makkelijker nee te zeggen.",
    ],
    benefits: [
      "Een heldere toets voor zakelijke en privékeuzes",
      "Waarden als bron van energie en leidraad voor je acties",
      "Geen woorden maar daden: je koppelt waarden aan gedrag",
    ],
  },
  {
    slug: "werkdocument",
    title: "Werkdocument",
    short: "Van inzicht naar praktijk, samen met je coach.",
    body: [
      "De uitkomsten van je OndernemersProfiel worden vastgelegd in een interactief werkdocument. Jij en je coach werken er allebei online in, via jouw digitale werkomgeving. Zo ontstaat een praktisch overzicht met tips en adviezen waarmee je direct aan de slag kunt.",
    ],
    benefits: [
      "Uitkomsten vertaald naar jouw dagelijkse praktijk",
      "Samen met je coach online werken",
      "Concrete tips en adviezen",
    ],
  },
  {
    slug: "persoonlijk-ondernemersplan",
    title: "Persoonlijk Ondernemers Plan",
    short: "Kort, bondig en praktisch: de koers voor nu, straks en de komende jaren.",
    body: [
      "Het begint bij wat je motiveert, waarom je kansen ziet, wat je wilt bereiken en hoe je dat gaat realiseren. Met aandacht voor de zes wezenlijke aspecten van ondernemen ontstaat structuur voor de juiste koers van je bedrijf.",
      "De coach ondersteunt je bij het bepalen van je motivatie, visie en missie en de vertaling daarvan naar heldere doelen, strategieën en actieplannen.",
    ],
    benefits: ["Structuur en duidelijkheid in een kort, praktisch plan", "Je ambities vertaald naar concrete stappen"],
  },
];

export const steps = [
  {
    title: "Kennismaken",
    text: "Het moet bovenal klikken tussen jou en je ondernemerscoach. Daarom maken we eerst vrijblijvend kennis.",
  },
  {
    title: "Plan van aanpak",
    text: "Op basis van jouw vraag maken we een concreet plan van aanpak en een begroting.",
  },
  {
    title: "Coaching",
    text: "Met beproefde methodieken werk je aan je doelen. Al onze coaches zijn zelf ook ondernemer.",
  },
  {
    title: "Specialisten",
    text: "Voor specifieke vragen schakelen we een specialist uit ons netwerk in. Via de online portal heb je snel antwoord.",
  },
];
