# Energiek Ondernemen

Website en persoonlijke online omgeving voor [energiekondernemen.nl](https://energiekondernemen.nl). Energiek Ondernemen is het landelijke netwerk van ondernemerscoaches voor ondernemers die in een dip zitten, vastlopen of (deels) arbeidsongeschikt zijn.

Deze applicatie vervangt het oude OndernemenPlus-portaal. Alles draait in één Next.js-app met een PostgreSQL-database en is met Docker Compose op te bouwen.

![De publieke website van Energiek Ondernemen](docs/images/site-home.webp)

De kern blijft de persoonlijke 1-op-1 coaching bij de ondernemer thuis. De online omgeving ondersteunt die gesprekken: de ondernemer doet tussendoor de opdrachten, de coach ziet de voortgang en alles komt samen op een persoonlijke profielpagina. Na het traject blijft de omgeving van de ondernemer, voor doelen en een maandelijkse reflectie.

<table>
  <tr>
    <td width="50%"><img src="public/images/portal/dashboard.webp" alt="Dashboard met de vier fasen"><br><sub><b>Dashboard.</b> De route in vier fasen; de coach zet elke fase open.</sub></td>
    <td width="50%"><img src="public/images/portal/stap.webp" alt="Een stap met uitleg"><br><sub><b>Een stap.</b> Met routebalk, uitleg, aanpak en een tip van de coaches.</sub></td>
  </tr>
  <tr>
    <td><img src="public/images/portal/profiel-hero.webp" alt="Persoonlijke profielpagina met het kompas"><br><sub><b>Profielpagina.</b> Alles op één pagina, met het persoonlijke kompas.</sub></td>
    <td><img src="public/images/portal/reflectie.webp" alt="Maandelijkse reflectie"><br><sub><b>Fase 4 · Na het traject.</b> Maandelijkse reflectie op energie, balans en doelen.</sub></td>
  </tr>
  <tr>
    <td><img src="public/images/portal/coach-deelnemer.webp" alt="Coachomgeving"><br><sub><b>Coachomgeving.</b> Fasen openzetten, advies schrijven, traject afronden.</sub></td>
    <td><img src="public/images/portal/digitale-coach.webp" alt="Digitale coach"><br><sub><b>AI Energiek Ondernemen coach.</b> Denkt mee tussen de gesprekken door.</sub></td>
  </tr>
  <tr>
    <td><img src="public/images/portal/schrijfhulp.webp" alt="Schrijfhulp bij een tekstveld"><br><sub><b>Schrijfhulp.</b> Steekwoorden erin, een voorstel eruit; voor ondernemer en coach.</sub></td>
    <td><img src="public/images/portal/profiel-ai.webp" alt="Persoonlijk portret op de profielpagina"><br><sub><b>Persoonlijk profiel.</b> Een portret en eigen kracht, geschreven op het hele profiel.</sub></td>
  </tr>
</table>

<sub>Alle screenshots tonen verzonnen demogegevens.</sub>

## Inhoud

1. [Hoe het geheel werkt](#hoe-het-geheel-werkt)
2. [De route van de ondernemer](#de-route-van-de-ondernemer)
3. [De persoonlijke profielpagina](#de-persoonlijke-profielpagina)
4. [Het advies: van uitkomsten naar actiepunten](#het-advies-van-uitkomsten-naar-actiepunten)
5. [Digitale coach (AI Energiek Ondernemen coach)](#digitale-coach-ai-energiek-ondernemen-coach)
6. [360° feedback per e-mail](#360-feedback-per-e-mail)
7. [Coaches en beheer](#coaches-en-beheer)
8. [Privacy en beveiliging (AVG)](#privacy-en-beveiliging-avg)
9. [Na het traject: fase 4](#na-het-traject-fase-4)
10. [Installeren met Docker Compose](#installeren-met-docker-compose) (en [op Unraid](docs/unraid.md))
11. [Demoversie](#demoversie)
12. [Lokaal ontwikkelen](#lokaal-ontwikkelen)
13. [Techniek en mappenstructuur](#techniek-en-mappenstructuur)
14. [Nog te doen](#nog-te-doen)

---

## Hoe het geheel werkt

```mermaid
flowchart LR
    B([Bezoeker]) --> S[Publieke website] --> K[Kennismaken<br/>bij de ondernemer thuis]
    K --> U[Coach nodigt uit<br/>inloglink per e-mail]
    subgraph P [Persoonlijke omgeving /portal]
        direction LR
        F1[Fase 1<br/>Analyse] --> F2[Fase 2<br/>Verdieping] --> F3[Fase 3<br/>Plan]
        F3 --> PR[[Profielpagina<br/>advies · actieplan · PDF]]
        F3 -. traject afgerond .-> F4[Fase 4<br/>Na het traject<br/>maandelijkse reflectie]
    end
    U --> F1
    F1 -- e-mail met persoonlijke link --> FB([360° feedbackgevers<br/>zonder account])
    C{{Coach /coach}} -. zet fasen open,<br/>schrijft advies, berichten .-> P
    D{{AI Energiek Ondernemen coach}} -. denkt mee .-> P
    classDef fase fill:#fff4ec,stroke:#ee7203,color:#241914;
    classDef na fill:#fde68a,stroke:#bd3418,color:#241914;
    class F1,F2,F3 fase;
    class F4 na;
```

Het idee in het kort:

1. **Een coach nodigt de ondernemer uit.** Zelf aanmelden kan niet: wie geïnteresseerd is, maakt via het contactformulier kennis. Na de uitnodiging staat de eerste fase (Analyse) open; de coach zet Verdieping en Plan open als de vorige fase is besproken. Fase 4 (Na het traject) gaat open als de coach het traject afrondt.
2. **De ondernemer doorloopt stappen** in eigen tempo. Elke stap wordt meteen bewaard, dus stoppen en later verdergaan kan altijd.
3. **De adviesmotor combineert alle uitkomsten** tot een persoonlijk advies met concrete actiepunten. Het advies volgt vaste regels, zodat altijd te zien is waarom iets wordt voorgesteld.
4. **De profielpagina zet alles op één persoonlijke pagina** met verhaal, stijl, levenswiel, kernwaarden, ikigai, drieluik, actieplan en advies.
5. **Het actieplan verbindt alles.** Acties komen uit het advies, de doelen, het ondernemersplan, van de coach, van de digitale coach of van de ondernemer zelf. Ze zijn af te vinken op de profielpagina en in het actieplan.
6. **De digitale coach helpt tussen de gesprekken door.** Hij kent het profiel, stelt vragen en kan op verzoek acties toevoegen. De eigen coach blijft het aanspreekpunt voor de grote gesprekken.
7. **Na het traject blijft de omgeving van de ondernemer.** In fase 4 houdt de ondernemer met een maandelijkse reflectie de doelen levend. De coach blijft meekijken, tenzij de ondernemer dat zelf uitzet.

## De route van de ondernemer

De stappen staan op één plek: `src/lib/steps.ts`. Het menu, het dashboard, de coachomgeving en de voortgangsring lezen allemaal deze lijst. De voortgang telt de elf stappen van fase 1 tot en met 3; fase 4 is doorlopend en telt niet mee.

| Fase | Stap | Wat de ondernemer doet | Bestand |
|---|---|---|---|
| Analyse | 1. Over jou | Intake: bedrijf, fase, uren, aanleiding, uitdaging en ambitie | `src/lib/instruments/intake.ts` |
| | 2. Ondernemersstijl | 32 stellingen; vier stijlen: Pionier, Verbinder, Organisator, Vakspecialist | `src/lib/instruments/profiel.ts` |
| | 3. QuickScan | 24 stellingen over balans, financiën, energie en grip, met per thema een signaal (groen, oranje, rood) | `src/lib/instruments/quickscan.ts` |
| | 4. 360° feedback | Drie tot acht mensen vullen dezelfde stijlvragen over de ondernemer in | zie [360° feedback](#360-feedback-per-e-mail) |
| Verdieping | 5. Levenswiel | Acht levensgebieden, met een cijfer voor toen, nu en straks | `src/lib/instruments/verdieping.ts` |
| | 6. Kernwaarden | Kaartsortering in vier stappen: kiezen, aanscherpen, betekenis, kompas | `src/lib/instruments/kernwaarden.ts` |
| | 7. Ikigai | Waarden, talenten, energie en bijdrage, hun overlappingen en de impact als leider | `verdieping.ts` |
| | 8. Drieluik | Verleden, heden en toekomst in beelden en betekenis, zakelijk en privé | `verdieping.ts` |
| Plan | 9. Doelen | Eén doel per perspectief (persoon, ondernemer, onderneming), getoetst met SMARTI, en drie acties voor dit kwartaal | `verdieping.ts` |
| | 10. Ondernemersplan | Persoonlijk Ondernemers Plan in zes onderdelen | `src/lib/instruments/plan.ts` |
| | 11. Mijn verhaal | Kop, kernzin, motto en drie alinea's; de digitale coach kan een eerste versie schrijven | `verdieping.ts` |
| Na het traject | 12. Reflectie | Elke maand: cijfers voor energie en balans, per doel op koers, bijsturen of bereikt, en terug- en vooruitkijken | `src/lib/reflectie.ts` |

```mermaid
flowchart LR
    I([Uitnodiging]) --> A[1 · Analyse<br/>open bij start]
    A -- coach zet open --> V[2 · Verdieping]
    V -- coach zet open --> P[3 · Plan]
    P -- coach rondt traject af --> R[4 · Na het traject<br/>doorlopend]
    classDef f fill:#fff4ec,stroke:#ee7203,color:#241914;
    class A,V,P,R f;
```

**Fasen openzetten.** Per ondernemer bepaalt de coach welke fasen openstaan (`users.open_phases`). Stappen in een dichte fase staan met een slotje in het menu en op het dashboard; de pagina's en het opslaan zijn ook op de server afgeschermd (`requireStep` in `src/lib/auth.ts`). Na de laatste open stap legt het dashboard uit dat de coach de volgende fase openzet. Bij het openzetten krijgt de ondernemer desgewenst een mail. Coaches en beheerders zien altijd alle fasen.

**Begeleiding onderweg.** Elke stap begint met een routebalk (stap x van 12) en uitklapbare uitleg: waarom de stap in de aanpak zit, hoe je hem aanpakt, wat hij oplevert en een tip van de coaches. Na afronden volgt een ‘goed gedaan’ met wat het resultaat betekent en de volgende stap. Bij veel vragen staat een i-knopje met uitleg en een voorbeeld. Het dashboard legt de fasen uit. Alle teksten staan in `src/lib/guidance.ts`; de onderdelen in `src/components/step-guide.tsx` en `InfoTip` in `src/components/forms.tsx`.

De vragenlijsten zijn eigen instrumenten, gebaseerd op wetenschappelijke literatuur. Er is dus geen licentie nodig. Ze zijn nog niet psychometrisch gevalideerd. De onderbouwing, de bronnen en een validatieplan staan in [`docs/instrumenten.md`](docs/instrumenten.md).

## De persoonlijke profielpagina

Adres: `/mijn-profiel` (achter de login). Componenten: `src/components/profiel-site/`.

De pagina is opgebouwd als een persoonlijke website in de huisstijl van Energiek Ondernemen: warm oranje en rood op donker en crème, met het logo in de kop. De opening toont het persoonlijke *kompas*: een kompasroos met het beeldmerk in het midden, de kernwaarden eronder en het eigen motto, naast een kaart met de ondernemersstijl. Hij vult zich vanzelf naarmate de ondernemer meer stappen doet. Bij een onderdeel dat nog leeg is, staat een knop naar de juiste stap.

Infographics op de pagina (`src/components/profiel-site/wauw.tsx`):

- **Wat ik al heb neergezet**: direct na de opening, met een voortgangsring voor de stappen, tellers die oplopen als ze in beeld komen (feedbackgevers, afgeronde acties, maanden onderweg, energie van eerste naar laatste reflectie) en een medaille per afgeronde fase.
- **Mijn verhaal** als tijdlijn, met een pulserend ‘nu’.
- **Mijn bedrijf** met grote cijfers en een fasebalk (start, groei, stabiel).
- **Mijn drieluik** als echt drieluik: één panorama van nacht via dag naar zonsopkomst, met een weg, groeiende bomen en een vlag op de top, verdeeld over drie scharnierende panelen. De eigen ‘beelden’ zweven als woorden in het plaatje; in het middelste paneel staat ‘Hier sta ik nu’.

Animaties staan uit bij ‘minder beweging’ in het systeem en in de PDF. De laatste pagina van de PDF draagt het logo van Energiek Ondernemen.

<table>
  <tr>
    <td width="50%"><img src="public/images/portal/profiel-mijlpalen.webp" alt="Wat ik al heb neergezet"><br><sub><b>Mijlpalen.</b> Voortgang, tellers en medailles.</sub></td>
    <td width="50%"><img src="public/images/portal/profiel-drieluik.webp" alt="Drieluik als panorama"><br><sub><b>Drieluik.</b> Toen, nu en straks als één panorama.</sub></td>
  </tr>
</table>

| Onderdeel | Bron |
|---|---|
| Kop, kernzin, kompas en stijlkaart | Mijn verhaal en kernwaarden (zonder verhaal: ondernemersstijl en kernwaarden) |
| Mijn verhaal | Mijn verhaal |
| Mijn bedrijf en mijn ambitie | Intake: bedrijf, branche, jaren, medewerkers, fase en ambitie |
| Mijn ondernemersstijl | Stijlscores, met een streepje voor het gemiddelde uit de 360° feedback |
| Levenswiel in beweging | Levenswiel, met een schuif van toen via nu naar straks |
| Hoe anderen mij zien | 360° feedback: zelfbeeld naast het beeld van anderen, de grootste verschillen en (alleen voor de ondernemer zelf) anonieme citaten |
| Hoe ik ervoor sta | QuickScan |
| Kernwaarden | Kernwaarden en kompas, met wat elke waarde betekent en de balans tussen waarden |
| Leiderschap-ikigai | Ikigai, als aanklikbaar diagram |
| Drieluik | Drieluik, met een knop om te wisselen tussen zakelijk en privé |
| Mijn ondernemersplan | Persoonlijk Ondernemers Plan: motivatie, visie, missie, doelen, strategie en acties |
| Actieplan | Doelen met de doelenpiramide, de SMARTI-check en een afvinklijst die direct het actieplan bijwerkt |
| Advies van mijn coach | Het persoonlijke advies dat de coach schrijft in de coachomgeving |
| Advies voor mij | Inzichten en de drie belangrijkste adviezen uit de adviesmotor |
| Mijn route | De drie fasen van het traject met de afgeronde stappen |
| Citaat en afsluiting | Belangrijkste inzicht, en knoppen naar de digitale coach, de eigen coach en opslaan als PDF |

**PDF.** Bovenaan de pagina staat de knop *PDF*. De server maakt dan een opgemaakte PDF in brochurestijl, met elke sectie op een eigen pagina, een voorblad met het logo en een afsluitende pagina met een uitnodiging (`src/lib/pdf.ts`, route `/mijn-profiel/pdf`). Daarvoor draait Chromium in de container (`apk add chromium` in de `Dockerfile`; een ander pad kies je met `CHROMIUM_PATH`). De ondernemer kiest of welzijn (QuickScan, levenswiel, advies) en het privédeel van het drieluik meegaan.

**Delen.** Via *Profiel delen* in het portaal maakt de ondernemer een link met een zelfgekozen wachtwoord. De gedeelde pagina toont het logo van Energiek Ondernemen en nodigt de kijker uit om zelf ook mee te doen.

Een coach kan de pagina van een eigen ondernemer bekijken via de coachomgeving (`/mijn-profiel?ondernemer=…`), alleen om te lezen. Elke inzage wordt vastgelegd in de audit log.

## Het advies: van uitkomsten naar actiepunten

`src/lib/advice.ts` bevat de adviesmotor. Die krijgt alle uitkomsten (intake, stijl, QuickScan, 360°, kernwaarden en plan) en maakt daaruit:

- een samenvatting en inzichten;
- **actiepunten** met een titel, het waarom, concrete stappen en een prioriteit. Rode QuickScan-thema's gaan voor. Daarna volgen stijl en valkuilen, een verschil van 15 punten of meer tussen zelfbeeld en 360°, werkdruk (55 uur of meer per week) en spanning tussen waarden en stijl;
- de volgende stappen en een voortgangspercentage.

De ondernemer zet een advies met één klik in het actieplan. Coaches kunnen de teksten en regels in dit ene bestand aanpassen.

## Digitale coach (AI Energiek Ondernemen coach)

Een AI-coach die in de geest van de coaches van Energiek Ondernemen met de ondernemer meedenkt, ook als de eigen coach er even niet is. Hij werkt met Claude van Anthropic.

**Wat hij doet**

- Hij voert een gesprek in eenvoudig Nederlands. Hij stelt één vraag per keer en helpt van inzicht naar een kleine volgende stap.
- Hij kent het profiel van de ondernemer: stijl, QuickScan, 360°, kernwaarden, levenswiel, ikigai, drieluik (alleen zakelijk), doelen, plan, advies en openstaande acties.
- Hij kan **acties toevoegen** aan het actieplan (tool `voeg_actie_toe`), alleen als de ondernemer daarmee instemt.
- Op de pagina Mijn verhaal schrijft hij op verzoek **een eerste versie** van de teksten. Velden die de ondernemer al heeft opgeslagen, blijven staan.
- Hij kent zijn grenzen. Hij geeft geen medisch, psychologisch, juridisch of fiscaal advies. Bij signalen van een crisis verwijst hij naar 113 en de huisarts, en bij grote beslissingen naar de eigen coach.

**Hoe het technisch werkt** (`src/lib/ai/`)

| Bestand | Rol |
|---|---|
| `prompt.ts` | Standaardnaam en standaardprompt; beheer kan beide aanpassen |
| `client.ts` | Anthropic-client, model, daglimiet, fallback en instellingen |
| `context.ts` | Stelt het profiel samen dat de coach te zien krijgt, zo beperkt mogelijk |
| `chat.ts` | De gesprekslus: opslaan, streamen, tool-aanroepen uitvoeren |
| `verhaal.ts` | Eerste versie van Mijn verhaal, als gestructureerde output (JSON-schema) |
| `src/app/api/digitale-coach/route.ts` | Endpoint dat het antwoord als stream naar de browser stuurt |

- **Model:** standaard `claude-opus-5-5`, aan te passen met `ANTHROPIC_MODEL`. Kies een model dat systeemberichten midden in een gesprek ondersteunt, zoals Claude Opus 5.5, Sonnet 5.5 of Haiku 5.5.
- **Profiel als systeembericht:** de vaste prompt staat bovenaan en wordt gecachet. Het actuele profiel gaat als systeembericht mee in het gesprek, maar alleen als het sinds de vorige keer is veranderd. Zo blijft de cache geldig en weet de coach toch wat er nieuw is.
- **Alleen aanvullen, nooit herschrijven:** elk bericht wordt precies zoals het naar de API ging versleuteld opgeslagen (`coach_messages`), met denkblokken en tool-aanroepen. Bij het volgende bericht gaat exact dezelfde geschiedenis mee. De API vereist dat, en zo blijft de prompt cache werken. "Nieuw gesprek" wist de hele geschiedenis.
- **Weigeringen:** met `AI_FALLBACKS=default` (standaard) schakelt de API bij een weigering door de veiligheidsfilters automatisch over op een ander model. Blijft het een weigering, dan krijgt de ondernemer een vriendelijke melding en wordt de beurt niet opgeslagen. Met `AI_FALLBACKS=off` staat dit uit.
- **Kosten in de hand:** maximaal `AI_DAILY_LIMIT` berichten per ondernemer per 24 uur (standaard 40) en hooguit vier tool-rondes per beurt.
- **Waarom de gesprekslus in de app zelf draait:** de app gebruikt de Messages API en geen gehoste agentdienst (Managed Agents). Daardoor staan de gesprekken alleen versleuteld in de eigen database en niet als sessie bij Anthropic, en is er geen extra dienst nodig.

**Aanzetten:** zet `ANTHROPIC_API_KEY` in `.env` en herstart. Een sleutel maak je in de Claude Console (platform.claude.com). Zonder sleutel is de digitale coach nergens zichtbaar.

**Schrijfhulp ("Schrijf mee")** (`src/lib/ai/schrijfhulp.ts`, `src/components/schrijfhulp.tsx`)

Bij bijna elk tekstveld dat de ondernemer of de coach zelf schrijft, staat een knop ✨ *Schrijf mee*. Je typt een paar steekwoorden (mag ook leeg) en kiest: eerste versie, verbeter mijn tekst, korter of concreter. De hulp gebruikt wat je eerder invulde als context, net als bij het kompas van de kernwaarden: bij een ikigai-deel de woorden die je koos, bij het kompas de betekenis van je waarden, bij een doel de titel. Het voorstel zet je met één klik in het veld of onder je eigen tekst. Er wordt pas iets bewaard als je zelf opslaat.

- **Ondernemer:** intake, kernwaarden (betekenis, gedrag, kompas), ikigai, drieluik, levenswiel, doelen, ondernemersplan en reflectie. Alleen met toestemming voor de digitale coach; zonder toestemming verwijst de knop daarnaar.
- **Coach:** boodschap, kracht, adviezen, notities, berichten en acties op de pagina van een ondernemer. Het profiel van de ondernemer gaat alleen mee als die zelf toestemming voor AI gaf; anders schrijft de hulp alleen op basis van de steekwoorden van de coach.
- Maximaal 60 voorstellen per gebruiker per uur. Zonder API-sleutel geeft de demo een voorbeeldtekst.

**Persoonlijk profiel** (`src/lib/ai/profiel.ts`, `src/app/mijn-profiel/ai-balk.tsx`)

Op de eigen profielpagina staat een balk: ✨ *Maak mijn profiel persoonlijk*. De digitale coach leest dan het hele profiel en schrijft teksten die de onderdelen met elkaar verbinden:

- een **portret** van de ondernemer (de analyse over jezelf) bovenaan de ondernemersstijl;
- eigen punten bij **Mijn kracht** en **Waar ik op let**, in plaats van de algemene kenmerken van de stijl;
- **inzichten** bij Advies voor mij, en de **spiegel** bij de 360°;
- de **kernzin**, de **tegelwijsheid** op het kompas en het **citaat** onderaan, alleen waar de ondernemer in Mijn verhaal zelf niets schreef. Eigen woorden gaan altijd voor.

De teksten staan versleuteld in de module `profiel-ai`, met een vingerafdruk van het profiel. Verandert het profiel, dan biedt de balk *Bijwerken* aan. De ondernemer kan de teksten uitzetten; intrekken van de AI-toestemming wist ze. Bij teksten van de AI staat een klein label. In een gedeelde versie zonder welzijn vallen het portret en de inzichten weg, omdat die het levenswiel en de QuickScan kunnen noemen. Hooguit tien keer per dag schrijven; het schrijven draait op de achtergrond.

**Prompt aanpassen:** log in als beheerder en ga naar Coachomgeving, Beheer, kaart Digitale coach. Gebruik `{{naam}}` voor de naam van de coach. "Standaard herstellen" zet de prompt uit `prompt.ts` terug.

**Privacy:** de ondernemer geeft eerst uitdrukkelijk toestemming en ziet daarbij wat er gedeeld wordt. Niet gedeeld worden het e-mailadres, gezondheidsgegevens, het privédeel van het drieluik en notities van de coach. De coach leest het gesprek niet mee. Wie de toestemming intrekt, wist daarmee ook het gesprek. Het gesprek zit in de gegevensexport.

## 360° feedback per e-mail

1. De ondernemer nodigt drie tot acht mensen uit, met naam, e-mailadres en relatie.
2. Zij krijgen een e-mail met een persoonlijke link (`/feedback/[token]`, 21 dagen geldig, zonder account) en vullen dezelfde stijlvragen over de ondernemer in.
3. Na een en na twee weken gaat automatisch een herinnering naar wie nog niet heeft ingevuld (`src/lib/feedback-mail.ts`, elk uur gecontroleerd). De ondernemer kan ook zelf een herinnering sturen, hooguit één per dag; een verlopen link krijgt dan een nieuwe geldigheid.
4. Op de pagina 360° feedback ziet de ondernemer per persoon of die heeft ingevuld, wanneer, hoeveel herinneringen er zijn verstuurd en wanneer de volgende gaat.
5. Na het invullen kan de feedbackgever nog twee open vragen beantwoorden: wat waardeer je en waar kan de ondernemer in groeien. Daarna wordt het e-mailadres van de feedbackgever gewist.
6. De resultaten zijn alleen zichtbaar als gemiddelde van minstens drie mensen, zodat niemand herkenbaar is.

## Coaches en beheer

- **Coach** (`/coach`): rondt het traject af (en kan het weer openen; zie [Na het traject](#na-het-traject-fase-4)), nodigt ondernemers uit (die worden automatisch aan de coach gekoppeld, met de gekozen fasen open), zet per ondernemer fasen van de route open, ziet de eigen ondernemers met hun voortgang, opent hun advies en profielpagina, schrijft een persoonlijk advies (boodschap, kracht en drie adviezen) dat op de profielpagina en bij Mijn coach verschijnt, stuurt berichten (met e-mailmelding) en zet acties klaar.
- **Beheerder** (`/coach/beheer`): nodigt ondernemers, coaches en beheerders uit, kent rollen toe, koppelt ondernemers aan een coach en beheert de prompt van de digitale coach.
- De eerste beheerder wordt bij het opstarten aangemaakt met `ADMIN_EMAIL` en `ADMIN_NAME`.
- Zelf aanmelden bestaat niet: een account ontstaat alleen door een uitnodiging. Het oude adres `/registreren` verwijst naar het contactformulier. Bij de eerste keer inloggen gaat iedereen eerst akkoord met de privacyverklaring.

## Privacy en beveiliging (AVG)

- **Versleuteling:** antwoorden, teksten, notities, gesprekken met de digitale coach en e-mailadressen van feedbackgevers staan versleuteld in de database (AES-256-GCM, sleutel `APP_ENCRYPTION_KEY`).
- **Inloggen zonder wachtwoord:** met een eenmalige link per e-mail, 30 minuten geldig, maximaal drie per kwartier. Tokens en sessies worden alleen gehasht opgeslagen. De sessie is een httpOnly-cookie.
- **Toegang:** een coach ziet alleen de eigen ondernemers. Elke inzage en wijziging door een coach komt in `audit_log`. Na het traject kijkt de coach mee, tenzij de ondernemer dat uitzet (opt-out).
- **Privacyverklaring:** wie via een uitnodiging binnenkomt, gaat bij de eerste keer inloggen akkoord met de privacyverklaring (`/akkoord`, `users.consent_at` en `consent_version`). Tot dan is er geen toegang tot de omgeving, de PDF of de digitale coach. Niet akkoord: uitloggen en contact opnemen.
- **Bijzondere gegevens:** de aanleiding "arbeidsongeschiktheid" is alleen te kiezen na aparte, uitdrukkelijke toestemming. Die aanleiding gaat nooit naar de digitale coach.
- **Rechten van de ondernemer:** de eigen gegevens downloaden (JSON) en het account met alle gegevens verwijderen, via Privacy en gegevens.
- **Geen tracking:** de lettertypes worden zelf gehost en er zijn geen externe scripts.
- **Contact zonder spam:** e-mailadressen en telefoonnummers staan niet in de HTML of JavaScript van de site (`src/lib/contacts.ts`). Ze verschijnen na een klik, als de browser een kleine rekenopgave heeft opgelost (ALTCHA, proof-of-work op de eigen server, zonder cookies of externe dienst). Het contactformulier op `/contact` gebruikt dezelfde controle, plus een honingpot en een limiet per IP-adres. Het bericht gaat per mail naar de infobox (`CONTACT_FORM_TO`), met de bezoeker als antwoordadres, en wordt niet in de database bewaard.
- **Nog te regelen door de organisatie:** de privacyverklaring juridisch laten toetsen. Verwerkersovereenkomsten afsluiten met de hosting-, mail- en AI-provider (Anthropic). Een register van verwerkingen en een bewaartermijnbeleid opstellen.

## Na het traject: fase 4

Een traject is een begin, geen eindpunt. Als de coach het traject afrondt (kaart *Traject* bij de ondernemer in de coachomgeving), gebeurt dit:

```mermaid
sequenceDiagram
    actor C as Coach
    participant A as App
    actor O as Ondernemer
    C->>A: Traject afronden
    A->>A: alle fasen open, logboek
    A-->>O: mail: je omgeving blijft van jou
    loop elke maand
        O->>A: reflectie: energie, balans, doelen, focus
        A-->>O: herinnering (alleen als aangezet)
    end
    O->>A: optioneel: inzage coach uitzetten (opt-out)
    A-->>C: alleen nog naam en status in de coachomgeving
```

- **Toegang blijft.** Profiel, doelen, actieplan, plan en profielpagina blijven bewaard en aan te passen. Het dashboard toont een banner *Je omgeving blijft van jou*.
- **Fase 4 · Na het traject** gaat open met de stap *Reflectie* (`/portal/reflectie`). Een coach kan deze fase ook eerder openzetten, bijvoorbeeld om tijdens het traject al te reflecteren.
- **De reflectie** vraagt om twee cijfers (energie, balans werk-privé), per doel uit stap 9 *op koers*, *bijsturen* of *bereikt*, en drie korte vragen: wat ging goed, wat heb je geleerd, waar richt je je op. Een grafiek toont de trend, de vorige focus staat ernaast.
- **Begeleiding.** Net als de andere stappen met uitleg, aanpak en tip. Bij de eerste keer een uitleg in vier stappen, elke maand een andere denkvraag, na het opslaan concrete vervolgstappen (actieplan, doelen, verhaal, coach), en bij twee keer achter elkaar een lage energie een rustige verwijzing naar de coach, de partner of de huisarts.
- **Terugkoppeling met advies.** Na het opslaan leest de digitale coach mee (Claude, `src/lib/ai/reflectie.ts`, gestructureerde output). Hij vat de ontwikkeling samen, noemt wat goed gaat en wat aandacht vraagt, geeft één tot drie adviezen voor de komende maand en een signaal: *op koers*, *let op* of *tijd voor een gesprek*. Dat gebeurt na het antwoord op de achtergrond (`after()`); de pagina ververst tot de terugkoppeling er is. Zonder toestemming voor de digitale coach (of zonder API-sleutel) volgt een terugkoppeling op vaste regels.
- **Vangnet.** De regels tellen altijd mee: bij energie of balans van 3 of lager, twee keer achter elkaar lage energie, een daling van 3 punten of meer, of twee doelen die bijsturing vragen, wordt het signaal altijd *tijd voor een gesprek*, wat de AI ook zegt. Bij signalen van een crisis verwijst de pagina naar de huisarts en 113.
- **Gesprek aanvragen.** Bij *tijd voor een gesprek* vraagt de ondernemer met één klik een persoonlijk gesprek aan bij de eigen coach, met desgewenst een korte toelichting. De coach krijgt een mail en een bericht in de omgeving; de reflectie zelf gaat niet mee. Hooguit één verzoek per dag.
- **Herinnering.** Maandelijks per mail, alleen als de ondernemer dat aanzet (`src/lib/reflectie.ts`, elk uur gecontroleerd samen met de 360°-herinneringen).
- **Inzage coach.** De coach blijft standaard meekijken, zodat er contact kan blijven. De ondernemer kan dat uitzetten met *Mijn coach mag blijven meekijken* (opt-out, ook weer aan te zetten). Staat het uit, dan ziet de coach de ondernemer nog in de lijst, maar zonder voortgang of links. Beheerders houden toegang. Het traject is weer te openen.
- **Opslag.** Reflecties staan versleuteld in de tabel `reflections`, zitten in de gegevensexport en zijn per stuk te verwijderen.

## Installeren met Docker Compose

```bash
cp .env.example .env
```

Vul in `.env` minimaal in:

| Variabele | Uitleg |
|---|---|
| `APP_URL` | Publieke URL, bijvoorbeeld `https://energiekondernemen.nl` |
| `POSTGRES_PASSWORD` | Wachtwoord van de database |
| `APP_ENCRYPTION_KEY` | Maak met `openssl rand -base64 32`. **Bewaar deze sleutel veilig en apart:** zonder deze sleutel zijn de gegevens niet meer te lezen. |
| `SMTP_URL`, `MAIL_FROM` | Mailserver, bijvoorbeeld `smtps://gebruiker:wachtwoord@smtp.provider.nl:465` |
| `CONTACT_FORM_TO`, `CONTACT_EMAIL` | Waar het contactformulier naartoe gaat, en het info-adres dat op de site verschijnt (allebei standaard `info@energiekondernemen.nl`) |
| `ADMIN_EMAIL`, `ADMIN_NAME` | De eerste beheerder |
| `ANTHROPIC_API_KEY` | Optioneel: zet de digitale coach aan |
| `ANTHROPIC_MODEL`, `AI_DAILY_LIMIT`, `AI_FALLBACKS` | Optioneel: model, daglimiet en fallback van de digitale coach |
| `DB_DATA` | Optioneel: map op de host voor de database (standaard een Docker-volume) |
| `DEMO_CODE` | Demo-accounts op de normale site, met toegangscode. Zie [Demoversie](#demoversie) |
| `DEMO_MODE`, `DEMO_RESET_HOURS` | Alleen voor een aparte demo-installatie, zie [Demoversie](#demoversie) |

```bash
docker compose up -d --build
```

Bij het opstarten voert de app de databasemigraties uit en maakt de beheerder aan. Log daarna in via `/inloggen` met het e-mailadres van de beheerder. De inloglink komt per e-mail.

Zet er een reverse proxy met HTTPS voor, zoals Caddy, Traefik of nginx. De app luistert op `APP_PORT` (standaard 3000). Zorg dat de proxy de stream niet buffert, anders verschijnen antwoorden van de digitale coach pas aan het eind. Bij nginx: `proxy_buffering off` voor `/api/digitale-coach`.

**Testen met nepmail:** zet `SMTP_URL=smtp://mailpit:1025` en start met:

```bash
docker compose --profile dev up -d --build
```

Alle mails zijn dan te zien op http://localhost:8025.

**Back-ups:** maak regelmatig een dump van de database. Bewaar `APP_ENCRYPTION_KEY` apart.

```bash
docker compose exec db pg_dump -U eo eo > backup.sql
```

**Updaten:** haal de nieuwe code op en draai opnieuw `docker compose up -d --build`. Nieuwe migraties worden bij het opstarten automatisch uitgevoerd.

**Kant-en-klare images:** bij elke push naar `main` bouwt GitHub Actions (`.github/workflows/docker-image.yml`) de images `ghcr.io/reonsmits/energiekondernemen:latest` en `:demo`. Daarmee kun je de app ook zonder eigen build draaien, zoals in de Docker-interface van Unraid.

**AVG:** wat de software regelt en wat je zelf nog moet regelen (KvK-gegevens, verwerkersovereenkomsten, DPIA) staat in [`docs/avg.md`](docs/avg.md).

**Unraid:** een stap-voor-stap handleiding voor Compose Manager met kant-en-klare images, reverse proxy, back-ups en een demo ernaast, staat in [`docs/unraid.md`](docs/unraid.md).

## Demoversie

Er zijn twee manieren om de omgeving met verzonnen gegevens te laten zien.

### Demo-accounts op de normale site (`DEMO_CODE`)

Handig om iemand de omgeving te laten zien, ook als de mail nog niet werkt. Zet in `.env` een toegangscode van minimaal 8 tekens, bijvoorbeeld `DEMO_CODE=$(openssl rand -hex 6)`, en herstart de app (geen nieuwe build nodig).

- Op `/inloggen` staat onder het gewone formulier **Demo bekijken met een toegangscode**. Met de code log je zonder e-mail in als demo-ondernemer Sanne de Vries of als demo-coach Eva Bakker.
- De demo-accounts (`@demo.energiekondernemen.nl`) staan naast de echte accounts. Een demo-coach ziet alleen de drie demo-ondernemers; er is bewust geen demo-beheerder, want beheer ziet alle accounts. In jouw eigen beheeroverzicht zie je de demo-accounts wel.
- Demo-accounts versturen nooit mail (ook geen 360°-uitnodigingen) en kunnen niemand uitnodigen, en een balk in de omgeving laat zien dat het een demo-account is.
- De demo-accounts worden bij elke start en elke `DEMO_RESET_HOURS` uur teruggezet. Echte accounts en de instellingen van de digitale coach blijven onaangeroerd.
- Zonder `ANTHROPIC_API_KEY` antwoordt de digitale coach voor demo-accounts met vooraf geschreven voorbeelden; voor echte accounts staat hij dan uit. Met een sleutel gebruiken demo-accounts echte AI.
- Maak `DEMO_CODE` weer leeg en herstart: de demo-accounts en hun gegevens worden dan verwijderd.

Deel de code alleen met mensen die de demo mogen zien.

### Aparte demosite (`DEMO_MODE`)

Met `DEMO_MODE=true` wordt de installatie een demo om de omgeving te laten zien:

- **Inloggen met één klik** op `/inloggen` als ondernemer, coach of beheerder. Inloggen met e-mail staat uit.
- **Verzonnen gegevens:** Sanne de Vries (interieurbouw) heeft alle elf stappen doorlopen, met 360° feedback, actieplan, berichten van haar coach en een gesprek met de digitale coach. Mark Jansen (hovenier) is halverwege (fase Plan staat nog dicht) en Fatima El Amrani (grafisch ontwerp) is net begonnen (alleen Analyse staat open). Coach Eva Bakker begeleidt alle drie. De gegevens staan in `src/lib/demo-seed.ts`.
- **Terugzetten:** bij elke start en elke `DEMO_RESET_HOURS` uur (standaard 24) worden alle accounts op `@demo.energiekondernemen.nl` verwijderd en opnieuw aangemaakt, en worden de naam en prompt van de digitale coach teruggezet.
- **Geen e-mail:** er gaat nooit mail de deur uit, ook niet met `SMTP_URL`.
- **Digitale coach zonder AI:** zonder `ANTHROPIC_API_KEY` antwoordt de coach met vooraf geschreven voorbeelden, aangevuld met gegevens uit het profiel (`src/lib/ai/demo-coach.ts`). Hij kan ook acties toevoegen en een eerste versie van Mijn verhaal maken. Met een sleutel gebruikt de demo echte AI, en betaal je voor elk bericht van bezoekers.
- **Duidelijk een demo:** een balk bovenaan elke pagina, en zoekmachines worden geweerd.

Gebruik voor de demo altijd een eigen database en een eigen `APP_ENCRYPTION_KEY`, nooit die van de echte site. `DEMO_MODE` wordt ook bij de build gebruikt: start na een wijziging met `docker compose up -d --build`.

## Lokaal ontwikkelen

Nodig: Node 22 en een PostgreSQL-database.

```bash
npm install
```

```bash
cp .env.example .env.local
```

Vul in `.env.local` in: `DATABASE_URL`, `APP_ENCRYPTION_KEY` en `ADMIN_EMAIL`. Start daarna:

```bash
npm run dev
```

De app draait op http://localhost:3000. Zonder `SMTP_URL` verschijnen mails, ook de inloglinks, in de serverlog.

Na een wijziging in `src/lib/db/schema.ts` maak je een nieuwe migratie:

```bash
npx drizzle-kit generate
```

Controleren voor een commit:

```bash
npm run lint && npx tsc --noEmit && npm run build
```

## Techniek en mappenstructuur

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL met Drizzle ORM, Nodemailer voor e-mail en de Anthropic SDK voor de digitale coach. Het productie-image draait op Node 22 Alpine als standalone build, onder een gebruiker zonder rootrechten.

| Pad | Inhoud |
|---|---|
| `src/app/(site)` | Publieke website, inloggen, contactformulier, privacyverklaring |
| `src/app/portal` | Persoonlijke omgeving: alle stappen, rapport, actieplan, digitale coach, privacy |
| `src/app/mijn-profiel` | Persoonlijke profielpagina |
| `src/app/coach` | Coachomgeving en beheer |
| `src/app/feedback/[token]` | Vragenlijst voor 360° feedbackgevers |
| `src/app/api/digitale-coach` | Streaming endpoint van de digitale coach |
| `src/lib/instruments` | Vragenlijsten en invulonderdelen |
| `src/lib/advice.ts` | Adviesmotor |
| `src/lib/steps.ts` | De route: fasen en stappen |
| `src/lib/guidance.ts` | Uitleg per fase en per stap |
| `src/lib/reflectie.ts` | Reflecties en de maandelijkse herinnering |
| `src/lib/demo.ts`, `src/lib/demo-seed.ts` | Demomodus en de verzonnen demogegevens |
| `src/lib/ai` | Digitale coach: prompt, context, gesprekslus, demo-antwoorden |
| `src/lib/db` | Databaseschema, verbinding en migraties bij het opstarten |
| `src/lib/site.ts` | Teksten van de publieke website |
| `drizzle/` | SQL-migraties |
| `docs/instrumenten.md` | Onderbouwing, bronnen en validatieplan van de instrumenten |
| `docs/unraid.md` | Handleiding voor hosten op Unraid |
| `docs/avg.md` | Wat de software voor de AVG regelt en wat de organisatie nog moet doen |
| `public/images/portal/` | Screenshots van de omgeving, voor de website en deze README |
| `unraid/compose/` | Compose-bestanden en instellingen voor Compose Manager op Unraid |
| `unraid/*.xml` | Sjablonen voor Add Container op Unraid |
| `.github/workflows/docker-image.yml` | Bouwt en publiceert de Docker-images |

## Nog te doen

- Officieel logo als SVG in `src/components/logo.tsx` (nu een benadering)
- KvK-nummer en adres invullen in `site.legal` (`src/lib/site.ts`)
- Eigen, licentievrije foto's in `public/images`
- PDF-export eenmaal testen in de Docker-container (Chromium)
- Pilot en validatie van de vragenlijsten (zie `docs/instrumenten.md`)
- Foto's uploaden bij het drieluik (nu tekst en steekwoorden)
- Gegevens overzetten uit het oude OndernemenPlus-portaal
- Automatisch opschonen na de bewaartermijn
- Optioneel: het OndernemersProfiel van Driessen koppelen (licentie aanwezig)
