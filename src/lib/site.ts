// Centrale site-instellingen en content.
// TODO: controleer alle teksten en contactgegevens voordat de site live gaat.

export const site = {
  name: "Energiek Ondernemen",
  domain: "energiekondernemen.nl",
  url: "https://energiekondernemen.nl",
  tagline: "Minder energiekosten. Meer ruimte om te ondernemen.",
  description:
    "Energiek Ondernemen helpt mkb-ondernemers hun energieverbruik inzichtelijk te maken, te verlagen en te verduurzamen: van energiescan tot zonnepanelen, opslag en subsidies.",
  contact: {
    // TODO: vervang door de echte gegevens.
    email: "info@energiekondernemen.nl",
    phone: "",
    address: "",
    kvk: "",
  },
};

export const nav = [
  { href: "/diensten", label: "Diensten" },
  { href: "/werkwijze", label: "Werkwijze" },
  { href: "/over-ons", label: "Over ons" },
  { href: "/contact", label: "Contact" },
];

export type Service = {
  slug: string;
  title: string;
  short: string;
  body: string;
  points: string[];
  icon: "scan" | "shield" | "grid" | "sun" | "coins" | "chart";
};

export const services: Service[] = [
  {
    slug: "energiescan",
    title: "Energiescan & inzicht",
    short:
      "Weet waar uw energie naartoe gaat. We brengen verbruik, pieken en besparingskansen helder in kaart.",
    body: "We analyseren uw meetdata, facturen en installaties en vertalen dat naar een overzicht dat u in één oogopslag begrijpt. Zo ziet u direct welke maatregelen het meeste opleveren.",
    points: [
      "Analyse van verbruiks- en kwartierdata",
      "Overzicht van besparingskansen met terugverdientijd",
      "Concreet advies, zonder vakjargon",
    ],
    icon: "scan",
  },
  {
    slug: "energiebesparingsplicht",
    title: "Energiebesparingsplicht",
    short:
      "Voldoen aan wet- en regelgeving zonder gedoe. Wij regelen onderzoek, maatregelen en rapportage.",
    body: "Verbruikt uw bedrijf meer dan 50.000 kWh elektriciteit of 25.000 m³ gas per jaar? Dan geldt de energiebesparingsplicht. Wij zorgen dat u voldoet en verzorgen de rapportage via het eLoket van RVO.",
    points: [
      "Toets of de plicht op u van toepassing is",
      "Onderzoek naar verplichte en rendabele maatregelen",
      "Rapportage aan RVO en contact met de omgevingsdienst",
    ],
    icon: "shield",
  },
  {
    slug: "netcongestie",
    title: "Netcongestie & slim energiebeheer",
    short:
      "Geen extra netcapaciteit? We zoeken ruimte binnen uw huidige aansluiting met slim sturen en opslag.",
    body: "Door netcongestie is extra transportcapaciteit vaak niet beschikbaar. Met piekbeperking, slim laden, batterijopslag en energiemanagement maken we groei toch mogelijk.",
    points: [
      "Analyse van piekbelasting en aansluitwaarde",
      "Advies over batterijopslag en slim laden",
      "Begeleiding richting netbeheerder",
    ],
    icon: "grid",
  },
  {
    slug: "zonnepanelen-opslag",
    title: "Zonnepanelen & batterijen",
    short:
      "Zelf duurzame stroom opwekken en slim benutten, met een systeem dat past bij uw bedrijf en dak.",
    body: "We ontwerpen een installatie die aansluit op uw verbruiksprofiel, en begeleiden de uitvoering met betrouwbare installatiepartners. Zo haalt u het maximale uit iedere opgewekte kWh.",
    points: [
      "Ontwerp op basis van uw verbruiksprofiel",
      "Onafhankelijke vergelijking van offertes",
      "Begeleiding tot en met oplevering",
    ],
    icon: "sun",
  },
  {
    slug: "subsidies",
    title: "Subsidies & financiering",
    short:
      "Haal alles uit regelingen als EIA, MIA/Vamil en ISDE. Wij zoeken uit wat er voor u mogelijk is.",
    body: "Er zijn veel fiscale regelingen en subsidies voor verduurzaming, maar de voorwaarden en deadlines zijn streng. Wij brengen de mogelijkheden in kaart en verzorgen de aanvragen.",
    points: [
      "Scan op passende regelingen",
      "Aanvraag en dossiervorming",
      "Bewaking van termijnen",
    ],
    icon: "coins",
  },
  {
    slug: "monitoring",
    title: "Monitoring & contracten",
    short:
      "Blijvend grip op verbruik en kosten, met inzicht in uw dashboard en een scherp energiecontract.",
    body: "Besparen stopt niet na één advies. Met doorlopende monitoring ziet u het effect van maatregelen en signaleren we afwijkingen. Ook kijken we kritisch naar uw energiecontract.",
    points: [
      "Online inzicht in verbruik en kosten",
      "Signalering bij afwijkend verbruik",
      "Advies bij het afsluiten van energiecontracten",
    ],
    icon: "chart",
  },
];

export const steps = [
  {
    title: "Kennismaking",
    text: "In een vrijblijvend gesprek leren we uw bedrijf, uw verbruik en uw ambities kennen.",
  },
  {
    title: "Energiescan",
    text: "We analyseren uw data en installaties en brengen de besparingskansen in kaart.",
  },
  {
    title: "Plan van aanpak",
    text: "U krijgt een helder plan met maatregelen, investeringen, subsidies en terugverdientijd.",
  },
  {
    title: "Uitvoering & monitoring",
    text: "We begeleiden de uitvoering en volgen de resultaten, zodat de besparing ook echt blijft.",
  },
];

export const sectors = [
  { title: "Retail & winkels", text: "Verlichting, koeling en klimaat slim geregeld." },
  { title: "Horeca", text: "Grip op keukens, koeling en piekverbruik." },
  { title: "Productie & logistiek", text: "Processen, perslucht en laadinfrastructuur." },
  { title: "Kantoren & zorg", text: "Comfort en besparing in balans." },
];

export const faqs = [
  {
    q: "Voor welke bedrijven is Energiek Ondernemen bedoeld?",
    a: "Voor ondernemers in het mkb die hun energiekosten willen verlagen, willen voldoen aan wet- en regelgeving of willen verduurzamen, van winkel en horeca tot productiebedrijf.",
  },
  {
    q: "Wat kost een energiescan?",
    a: "Dat hangt af van de omvang van uw bedrijf en de beschikbare data. Na een kort kennismakingsgesprek ontvangt u een heldere offerte vooraf.",
  },
  {
    q: "Moet ik voldoen aan de energiebesparingsplicht?",
    a: "Die plicht geldt als uw bedrijf per locatie meer dan 50.000 kWh elektriciteit of 25.000 m³ aardgas(equivalent) per jaar verbruikt. We toetsen dit graag samen met u.",
  },
  {
    q: "Werken jullie onafhankelijk?",
    a: "Ja. We adviseren in uw belang en vergelijken waar nodig meerdere leveranciers en installateurs.",
  },
];
