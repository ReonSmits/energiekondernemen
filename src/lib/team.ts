// Het kernteam, met de teksten van de vorige website.

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  photo: string;
  phone?: { label: string; href: string };
  linkedin?: string;
  bio: string[];
};

export const team: TeamMember[] = [
  {
    slug: "norman-klarenbeek",
    name: "Norman Klarenbeek",
    role: "Oprichter en ondernemerscoach",
    photo: "/images/kernteam/norman-klarenbeek-93.jpg",
    phone: { label: "06 - 29 50 66 57", href: "+31629506657" },
    linkedin: "https://www.linkedin.com/in/normanklarenbeek",
    bio: [
      "Als ondernemer ben je gewend om beslissingen te nemen, verantwoordelijkheid te dragen en door te gaan. Voor je het weet ben je vooral aan het managen wat er is, in plaats van bouwen aan wat je werkelijk wilt. Tegelijkertijd kunnen twijfel, vermoeidheid of richtingloosheid zich stilletjes aandienen.",
      "Met ruim 30 jaar ondernemerservaring, als eigenaar van vier bedrijven én in diverse managementrollen, weet ik hoe dat voelt. In 2013, na een intensief en transformerend healingtraject van 14 weken intern, besloot ik al mijn kennis, levenservaring en ondernemerservaring te bundelen in één missie: ondernemers begeleiden die uitgeblust zijn, vastlopen of opnieuw richting willen of moeten bepalen. Dankzij dit traject heb ik niet alleen diepgaande inzichten opgedaan, maar ook concrete handvatten ontwikkeld om ondernemers effectief te coachen.",
      "Mijn werk begint waar jij vastloopt of voelt dat het anders moet. In mijn begeleiding sta jij centraal! Met een aanstekelijk enthousiasme en beproefde aanpak weet ik te inspireren en te motiveren, en creëren we beweging waar het vastzit en richting waar het mogelijk onduidelijk is. Dat is geen belofte, dat is ervaring.",
    ],
  },
  {
    slug: "marijke-klosse",
    name: "Marijke Klosse",
    role: "Ondernemerscoach, stress en burn-out",
    photo: "/images/kernteam/marijke-klosse-92.jpg",
    linkedin: "https://nl.linkedin.com/pub/marijke-klosse/17/970/b98",
    bio: [
      "Als kind uit een horecagezin is het ondernemen mij met de paplepel ingegoten. Van jongs af aan heb ik geleerd wat aanpakken is en veel mensenkennis opgedaan. Als ondernemer heb ik vanaf scratch een pizzafabriek opgebouwd en later verkocht. Mijn kennis en ondernemerservaring deel ik graag met collega-ondernemers.",
      "In de afgelopen jaren heb ik meer dan 400 ondernemers geholpen om na een periode van arbeidsongeschiktheid hun bedrijf op een succesvolle wijze voort te zetten. Ik heb mij verder ontwikkeld als stress- en burn-outcoach. Met een beproefde aanpak help ik uitgebluste ondernemers om energiek hun werkzaamheden te hervatten en weer grip te krijgen op hun werk en leven. Daar word ik blij van.",
      "Men ervaart mij als betrokken, praktisch, vindingrijk en oplossingsgericht. Ik kom snel tot de kern en weet mensen te motiveren en te stimuleren om het beste uit zichzelf en hun bedrijf te halen. Ik zeg wel eens gekscherend: mijn rimpels vertellen het verhaal van doorleefd ondernemerschap. De ‘school of life’ heeft me geleerd dat compassie, positiviteit en persoonlijk contact het belangrijkste zijn.",
    ],
  },
  {
    slug: "annelies-schuler",
    name: "Annelies Schuler",
    role: "Ondernemerscoach financiën en overnameadviseur",
    photo: "/images/kernteam/annelies-schuler.jpg",
    linkedin: "https://www.linkedin.com/in/ahschuler/",
    bio: [
      "Meer dan 25 jaar ervaring als directeur en mede-eigenaar van een administratie- en belastingadvieskantoor met 20 medewerkers. Als adviseur heb ik meer dan 1.000 klanten in alle branches begeleid. Ik heb de start, doorstart, enorme pieken en dalen en de verkoop en overdracht mogen meemaken. En dan niet alleen bij mijn eigen onderneming, maar ook bij mijn klanten. Een indrukwekkende leerschool, zowel door alle praktijkervaringen als door privéontwikkelingen en de gevolgde opleidingen.",
      "Mijn kracht ligt in de combinatie van oprechte aandacht, positiviteit, kennis van en grip op cijfers, het bewaken van de balans en het optimaliseren van de structuur.",
      "Als ondernemerscoach ga ik op een begrijpelijke manier samen met je aan de slag met de financiële kant van het ondernemerschap. Waar wil je naartoe, en welke cijfers, aandachtspunten en keuzemomenten horen daarbij? Belangrijk is om daarbij te zien wat inzicht in cijfers, of het tekort daaraan, doet met je gevoel over het ondernemerschap. Welke rust en onrust brengt dit met zich mee?",
      "Wil je jouw bedrijf verkopen of een bedrijf overnemen, dan kan ik je daarbij eveneens ondersteunen. Als overnameadviseur begeleid ik het hele proces, waarbij ik behalve de zakelijke kant ook oog heb voor de emotionele aspecten die spelen.",
      "Maar het belangrijkste is dat je een helder beeld hebt en houdt van de cijfermatige kant van het ondernemerschap, zodat er rust en inzicht is.",
    ],
  },
  {
    slug: "annemiek-vonk",
    name: "Annemiek Vonk",
    role: "Specialist bedrijfswaardering en bedrijfsoverdracht",
    photo: "/images/kernteam/annemiek-vonk-95.jpg",
    bio: [
      "De meeste ondernemers in het mkb hebben geen of slechts beperkte ervaring met een bedrijfsoverdracht. Naast inzicht in de waarde van de onderneming is daarom vaak ook ondersteuning en advies gedurende het hele proces gewenst.",
      "Elke onderneming en ondernemer is anders. De begeleiding bij de bedrijfsoverdracht is daarom altijd maatwerk. Ik hecht veel waarde aan open en eerlijke communicatie, en mijn aanpak is inzichtelijk, creatief en praktisch. Van belang is samen te werken met de juiste specialisten op andere vakgebieden. Dat maakt Energiek Ondernemen voor mij een waardevolle partner.",
    ],
  },
];
