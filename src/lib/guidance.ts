import type { PhaseKey, StepKey } from "./steps";

/**
 * Begeleiding in de online omgeving: per fase en per stap uitleg over het waarom, wat het oplevert,
 * hoe je het aanpakt en wat de uitkomst betekent. De teksten volgen de aanpak van Energiek Ondernemen:
 * eerst helder krijgen waar je staat (analyse), dan wat je drijft (verdieping), dan wat je gaat doen (plan).
 */

export type StepGuidance = {
  /** Waarom deze stap in de aanpak zit. */
  waarom: string;
  /** Wat je eraan overhoudt. */
  oplevert: string[];
  /** Hoe je de stap het beste aanpakt. */
  aanpak: string[];
  /** Een tip van de coaches. */
  tip: string;
  /** Wat het betekent als je de stap hebt afgerond, en hoe het verder gaat. */
  klaar: string;
};

export const phaseGuidance: Record<PhaseKey, { intro: string; uitkomst: string; klaar: string }> = {
  analyse: {
    intro:
      "Je begint met een eerlijke foto van nu. Hoe gaat het met je bedrijf, met je energie en met je financiën? Wat voor ondernemer ben je, en hoe zien anderen jou? Zonder oordeel: het is een vertrekpunt.",
    uitkomst: "Een helder beeld van waar je staat, je ondernemersstijl en de thema's die aandacht vragen.",
    klaar: "Je weet nu waar je staat. Dat is vaak de lastigste stap, omdat je eerlijk naar jezelf moet kijken. In de verdieping ga je op zoek naar wat je drijft.",
  },
  verdieping: {
    intro:
      "Nu je weet waar je staat, kijk je naar wat je drijft. Welke gebieden in je leven vragen aandacht, wat vind je echt belangrijk, waar word je blij van en waar wil je naartoe? Hier zit de energie voor de volgende stap.",
    uitkomst: "Je kernwaarden, je leiderschap-ikigai en een beeld van je verleden, heden en toekomst.",
    klaar: "Je kent nu je kompas. In de laatste fase zet je dat om in doelen en een concreet plan.",
  },
  plan: {
    intro:
      "Van inzicht naar actie. Je kiest drie doelen: voor jezelf als persoon, als ondernemer en voor je onderneming. Die maak je concreet tot wat je dit kwartaal doet. Tot slot schrijf je je eigen verhaal.",
    uitkomst: "Een actieplan voor dit kwartaal, je ondernemersplan en je persoonlijke profielpagina.",
    klaar: "Je profiel is compleet. Bespreek het met je coach en houd je actieplan bij: elke afgevinkte actie telt.",
  },
  reflectie: {
    intro:
      "Je traject is een begin, geen eindpunt. In deze fase houd je je doelen levend: elke maand sta je even stil bij je energie, je balans en hoe je doelen ervoor staan. Je omgeving blijft van jou, ook als de begeleiding stopt.",
    uitkomst: "Een groeiend logboek van je reflecties, een trend in je energie en balans, en je focus voor de komende maand.",
    klaar: "Mooi dat je even stilstond. Kom volgende maand terug en kijk wat er veranderd is.",
  },
};

export const stepGuidance: Record<StepKey, StepGuidance> = {
  intake: {
    waarom:
      "Iedere ondernemer is anders. Met wat je hier vertelt over je bedrijf, je situatie en je ambities maken we het advies en de vervolgstappen persoonlijk. Je coach leest het ook, zodat het eerste gesprek meteen over de kern gaat.",
    oplevert: ["Advies dat past bij jouw situatie", "Een goed startpunt voor het gesprek met je coach"],
    aanpak: [
      "Vul in wat je weet. Velden die je niet zeker weet, kun je later aanpassen.",
      "Wees eerlijk over hoe het gaat. Je antwoorden zijn alleen voor jou en je coach.",
      "Vertel in je eigen woorden wat je hoopt te bereiken. Er is geen goed of fout antwoord.",
    ],
    tip: "Schrijf zoals je praat. Een paar eerlijke zinnen zeggen meer dan een lang, netjes verhaal.",
    klaar: "Je coach weet nu wie je bent en waar je mee zit. Daarna ontdek je je ondernemersstijl.",
  },
  profiel: {
    waarom:
      "Iedere ondernemer heeft een eigen manier van werken. De een ziet overal kansen, de ander zorgt dat alles klopt. Als je weet welke stijl je hebt, snap je beter waar je energie van krijgt en waar je valkuilen liggen.",
    oplevert: ["Je ondernemersstijl: pionier, verbinder, organisator of vakspecialist", "Je krachten en valkuilen", "Een vergelijking met hoe anderen jou zien (na de 360° feedback)"],
    aanpak: [
      "Ga af op hoe je meestal bent, niet hoe je zou willen zijn.",
      "Twijfel je? Neem je eerste gevoel. Dat klopt meestal het best.",
      "Er bestaat geen beste stijl. Elke stijl heeft sterke kanten en valkuilen.",
    ],
    tip: "Denk aan een gewone werkweek, niet aan je beste of je slechtste week.",
    klaar: "Je weet nu wat voor ondernemer je bent. Met de QuickScan kijk je hoe het op dit moment gaat.",
  },
  quickscan: {
    waarom:
      "Veel ondernemers lopen vast op dezelfde vier thema's: de balans tussen werk en privé, geld en financiën, energie en gezondheid, en grip op het bedrijf. De QuickScan laat zien welk thema nu de meeste aandacht vraagt.",
    oplevert: ["Een score per thema, met groen, oranje of rood", "Een richting voor je advies en actieplan"],
    aanpak: [
      "Kijk naar de afgelopen drie maanden.",
      "Antwoord vanuit hoe het is, niet hoe het zou moeten.",
      "Een rode score is geen oordeel. Het is een signaal waar je kunt beginnen.",
    ],
    tip: "Rood op energie of financiën? Je hoeft het niet alleen op te lossen. Bespreek het met je coach.",
    klaar: "Je ziet nu welke thema's aandacht vragen. Vraag daarna een paar mensen om feedback.",
  },
  feedback: {
    waarom:
      "Hoe je jezelf ziet en hoe anderen je zien, verschilt vaak. Juist in dat verschil zitten blinde vlekken en verborgen talenten. Met de 360° feedback vul je drie mensen om je heen hetzelfde korte vragenlijstje in als jij.",
    oplevert: ["Een vergelijking tussen jouw beeld en dat van anderen", "Inzicht in sterke kanten die je zelf misschien niet ziet"],
    aanpak: [
      "Vraag minstens drie mensen die je goed kennen in je werk: een klant, een medewerker, een partner of een collega-ondernemer.",
      "Kies niet alleen mensen die het met je eens zijn.",
      "Zij krijgen een persoonlijke link en hebben er ongeveer vijf minuten voor nodig. Hun antwoorden zijn anoniem. Wie nog niet heeft ingevuld, krijgt na een en na twee weken vanzelf een herinnering.",
    ],
    tip: "Laat even van tevoren weten dat er een mail komt. Dan reageren mensen sneller.",
    klaar: "Je hebt genoeg reacties binnen. Op je profielpagina zie je het verschil tussen jouw beeld en dat van anderen. Op naar de verdieping.",
  },
  levenswiel: {
    waarom:
      "Ondernemen raakt je hele leven. Het levenswiel laat zien hoe tevreden je bent over acht gebieden, en hoe dat veranderd is. Zo zie je waar het wringt en waar je naartoe wilt.",
    oplevert: ["Een beeld van toen, nu en straks op acht gebieden", "Het gebied dat je als eerste aanpakt"],
    aanpak: [
      "Geef per gebied een cijfer van 0 tot 10: een jaar geleden, nu, en over een jaar.",
      "Kijk daarna naar het hele wiel. Waar is het verschil tussen nu en straks het grootst?",
      "Kies één gebied om mee te beginnen en schrijf op wat je eerste stap is.",
    ],
    tip: "Een 10 hoeft niet. De vraag is: welk cijfer is voor jou goed genoeg?",
    klaar: "Je weet nu welk gebied aandacht vraagt. Daarna zoek je uit welke waarden voor jou het belangrijkst zijn.",
  },
  kernwaarden: {
    waarom:
      "Kernwaarden zijn je innerlijke kompas. Als je werk past bij wat je belangrijk vindt, kost het minder energie. Als het schuurt, merk je dat aan stress en twijfel. Je kiest stap voor stap de vier tot acht waarden die echt bij je horen.",
    oplevert: ["Je kernwaarden en waarom ze bij je passen", "Een kompas voor keuzes in je werk en leven"],
    aanpak: [
      "Kies eerst ruim uit de lijst: alles wat je aanspreekt.",
      "Maak het dan steeds kleiner, tot er vier tot acht overblijven.",
      "Schrijf bij elke waarde waaraan je merkt dat die belangrijk is. Een voorbeeld uit je eigen leven helpt.",
    ],
    tip: "Twijfel je tussen twee waarden? Vraag jezelf: welke zou ik niet willen opgeven, ook als het me geld kost?",
    klaar: "Je kompas staat. Met de ikigai kijk je hoe je waarden, talenten, energie en bijdrage samenkomen.",
  },
  ikigai: {
    waarom:
      "Ikigai komt uit Japan en betekent zoiets als ‘waar je voor opstaat’. In de leiderschap-ikigai leg je vier cirkels over elkaar: je waarden, je talenten, waar je energie van krijgt en wat je wilt bijdragen. Waar ze samenkomen, ligt de kern van jouw leiderschap.",
    oplevert: ["Je kracht, passie, ideale rol en ambitie", "Een zin over de kern van jouw leiderschap"],
    aanpak: [
      "Begin met de vier cirkels. Schrijf per cirkel een paar zinnen en kies twee of drie kernwoorden.",
      "Kijk dan naar de overlappingen. Wat zie je als je twee cirkels naast elkaar legt?",
      "Vat het samen in één zin: de kern. Die mag nog schuren, je kunt hem later aanpassen.",
    ],
    tip: "Vraag iemand die je goed kent waar jij goed in bent. Talenten zie je bij jezelf vaak het slechtst.",
    klaar: "Je weet nu wat jouw leiderschap uniek maakt. Met het drieluik maak je de reis van verleden naar toekomst zichtbaar.",
  },
  drieluik: {
    waarom:
      "Een drieluik bestaat uit drie panelen: verleden, heden en toekomst. Door je verhaal in beelden en een paar woorden te vangen, zie je de rode draad en wordt de toekomst concreet. Je maakt een zakelijk drieluik, en als je wilt ook een privé-drieluik.",
    oplevert: ["Je verhaal in drie panelen", "Een beeld van hoe het eruitziet als het goed gaat"],
    aanpak: [
      "Begin bij het verleden. Welke momenten, mensen of beelden hebben je gevormd?",
      "Beschrijf het heden zoals het is, met wat goed gaat en wat schuurt.",
      "Maak de toekomst zo concreet mogelijk: wat zie je, wat hoor je, wat doe je op een gewone dinsdag?",
    ],
    tip: "Denk in beelden: een plek, een voorwerp, een moment. Beelden blijven beter hangen dan abstracte woorden.",
    klaar: "De verdieping is klaar. Je weet wat je drijft. Nu maak je dat concreet met doelen.",
  },
  doelen: {
    waarom:
      "Inzicht wordt pas verandering als je er iets mee doet. Je kiest drie doelen: voor jezelf als persoon, als ondernemer en voor je onderneming. Met de planningspiramide werk je ze uit van drie jaar naar dit kwartaal, en met SMARTI maak je ze haalbaar.",
    oplevert: ["Drie doelen, uitgewerkt van drie jaar naar dit kwartaal", "Concrete acties die in je actieplan komen"],
    aanpak: [
      "Kies per perspectief één doel dat er echt toe doet. Gebruik je levenswiel, kernwaarden en QuickScan als inspiratie.",
      "Werk het uit van ver naar dichtbij: waar sta je over drie jaar, over een jaar, en wat doe je dit kwartaal?",
      "Toets het met SMARTI en schrijf drie acties op die je deze weken kunt doen.",
    ],
    tip: "Klein is goed. Een actie die je deze week kunt doen, werkt beter dan een groot plan dat in de la blijft.",
    klaar: "Je acties staan in je actieplan. Vink ze af als je ze gedaan hebt. Daarna werk je je ondernemersplan uit.",
  },
  plan: {
    waarom:
      "Je ondernemersplan legt in zes onderdelen vast waar je bedrijf voor staat en hoe je verder gaat. Het is geen dik document voor de bank, maar een kompas voor jezelf. Je bouwt voort op alles wat je al hebt gedaan.",
    oplevert: ["Je koers in zes onderdelen", "Een basis voor gesprekken met je coach, partner of financier"],
    aanpak: [
      "Vul per onderdeel een paar zinnen in. Kort en eerlijk is beter dan volledig.",
      "Gebruik je doelen en kernwaarden. Past je plan bij wie je bent?",
      "Je kunt tussendoor opslaan en later verder gaan.",
    ],
    tip: "Lees je plan hardop voor aan iemand. Klinkt het als jij? Dan zit het goed.",
    klaar: "Je koers staat op papier. Als laatste schrijf je je eigen verhaal voor je profielpagina.",
  },
  verhaal: {
    waarom:
      "Je profielpagina vertelt in je eigen woorden wie je bent, waar je vandaan komt en waar je naartoe gaat. Het is de afsluiting van de route en een mooi startpunt voor gesprekken met je coach, je partner of je klanten.",
    oplevert: ["De teksten voor je persoonlijke profielpagina", "Een verhaal dat je kunt delen met een link of als PDF"],
    aanpak: [
      "Lees eerst je drieluik en je ikigai terug. Daar staat de inhoud al.",
      "Begin met de kop: twee regels die jou samenvatten.",
      "Schrijf daarna drie korte alinea's: waar je vandaan komt, waar je nu staat en waar je naartoe wilt.",
    ],
    tip: "Laat het een paar dagen liggen en lees het dan opnieuw. Wat je dan nog steeds klopt, is jouw verhaal.",
    klaar: "Je profielpagina is compleet. Bekijk hem, deel hem als je wilt en bespreek hem met je coach.",
  },
  reflectie: {
    waarom:
      "Na een traject zakt de aandacht voor je doelen snel weg. Een korte vaste reflectie houdt je koers vast: je ziet wat werkt, wat bijsturing vraagt en hoe je energie zich ontwikkelt.",
    oplevert: ["Een cijfer voor je energie en je balans, maand na maand", "Per doel: op koers, bijsturen of bereikt", "Je focus voor de komende maand"],
    aanpak: [
      "Plan elke maand een vast moment, bijvoorbeeld de eerste maandagochtend.",
      "Geef eerst je cijfers, zonder lang na te denken.",
      "Kijk dan per doel hoe het ervoor staat en schrijf op wat je hebt geleerd.",
      "Sluit af met één ding waar je de komende maand op let.",
    ],
    tip: "Zet de maandelijkse herinnering aan. Tien minuten per maand is genoeg om je doelen levend te houden.",
    klaar: "Je reflectie staat erin. Volgende maand zie je in de trend hoe het gaat.",
  },
};

/** Uitleg bij de acht gebieden van het levenswiel. */
export const levensgebiedInfo: Record<string, string> = {
  groei: "Leer je nog, ontwikkel je jezelf, en heb je tijd voor dingen die je nieuwsgierig maken?",
  werk: "Hoe tevreden ben je over je werk, je bedrijf en de richting die het op gaat?",
  geld: "Heb je genoeg om rustig te leven? Denk aan inkomen, buffer, schulden en zorgen over geld.",
  relatie: "Je partner, of het ontbreken daarvan. Is er tijd, aandacht en steun?",
  familie: "Ouders, kinderen, broers en zussen. Hoe is het contact en de tijd die je samen hebt?",
  vrienden: "Mensen om je heen buiten werk en familie. Zie je ze genoeg?",
  gezondheid: "Slaap, beweging, eten en hoe fit je je voelt. Hoe is je energie aan het eind van de dag?",
  vrijetijd: "Tijd voor jezelf, hobby's en ontspanning, zonder dat je aan werk denkt.",
};

/** Voorbeelden bij de onderdelen van de ikigai. */
export const ikigaiVoorbeeld: Record<string, string> = {
  waarden: "Bijvoorbeeld: eerlijkheid, vakmanschap, vrijheid, familie.",
  talenten: "Bijvoorbeeld: snel overzicht hebben, mensen op hun gemak stellen, problemen oplossen.",
  energie: "Bijvoorbeeld: iets nieuws opbouwen, een tevreden klant, buiten werken, samen met een team.",
  bijdrage: "Bijvoorbeeld: ondernemers in de regio laten groeien, mensen een veilige plek geven om te werken.",
  kracht: "Wat lukt jou door wie je bent en wat je kunt? Bijvoorbeeld: ‘ik bouw teams waar mensen trots op zijn’.",
  passie: "Waar zou je ook aan werken als niemand je betaalde? Bijvoorbeeld: ‘vakmanschap doorgeven’.",
  rol: "Welke rol past bij je talenten en je bijdrage? Bijvoorbeeld: bouwer, gids, verbinder, maker.",
  ambitie: "Wat wil je over een paar jaar bereikt hebben? Bijvoorbeeld: ‘een bedrijf dat zonder mij draait’.",
};

/** Voorbeelden bij de panelen van het drieluik. */
export const drieluikVoorbeeld: Record<string, { beelden: string; tekst: string }> = {
  verleden: { beelden: "Bijvoorbeeld: de werkplaats van mijn vader, mijn eerste klant, een moeilijk jaar.", tekst: "Wat heb je meegenomen uit die tijd? Wat heb je geleerd?" },
  heden: { beelden: "Bijvoorbeeld: een volle agenda, een team van zeven, avonden achter de laptop.", tekst: "Wat gaat goed, en wat kost te veel energie?" },
  toekomst: { beelden: "Bijvoorbeeld: een team dat zelfstandig draait, vrije vrijdagen, een eigen pand.", tekst: "Hoe voelt het als het goed gaat? Wat doe je dan anders?" },
};

/** Uitleg en voorbeelden bij SMARTI. */
export const smartiInfo: Record<string, string> = {
  s: "Beschrijf precies wat je wilt bereiken. Niet ‘meer rust’, maar ‘twee avonden per week geen werk’.",
  m: "Waaraan zie je dat het gelukt is? Een aantal, een bedrag, een moment.",
  a: "Waarom wil jij dit, en niet alleen je omgeving? Als het niet van jou is, houd je het niet vol.",
  r: "Is het haalbaar met de tijd, het geld en de energie die je hebt? Wat heb je nodig?",
  t: "Wanneer is het klaar? Een datum maakt het concreet.",
  i: "Wat levert het je op? Als het je niet raakt, schuif je het voor je uit.",
};

/** Uitleg bij de stappen van de planningspiramide. */
export const piramideInfo = {
  over3jaar: "Je stip op de horizon. Hoe ziet het eruit als dit doel bereikt is?",
  over1jaar: "Wat moet er over een jaar staan om op koers te liggen?",
  ditKwartaal: "Wat ga je de komende drie maanden doen? Dit is waar je echt mee aan de slag gaat.",
  acties: "Drie concrete acties voor de komende weken. Ze komen in je actieplan, waar je ze kunt afvinken.",
};
