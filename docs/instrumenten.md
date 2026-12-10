# Instrumenten: onderbouwing en validatie

Energiek Ondernemen gebruikt eigen instrumenten. De stellingen zijn zelf geschreven, zodat er geen licentie nodig is. Ze zijn wel gebaseerd op constructen uit openbare, wetenschappelijke literatuur.

> **Belangrijk:** "gebaseerd op wetenschappelijk onderzoek" is niet hetzelfde als "gevalideerd". Een nieuw instrument is pas gevalideerd als het statistisch is getoetst op echte respondenten (zie het validatieplan hieronder). Gebruik tot die tijd op de website niet het woord "gevalideerd".

## 1. Ondernemersstijl (profiel, 32 items)

Vier stijlen van elk 8 items op een 5-puntsschaal (helemaal oneens tot helemaal eens). Eén item per stijl wordt omgekeerd gescoord, om instemmingsneiging te dempen. De score per stijl is het gemiddelde, omgerekend naar 0 tot 100. De items staan door elkaar, zodat de stijlen niet in blokken staan.

| Stijl | Construct | Bronnen |
|---|---|---|
| Pionier | Ondernemende oriëntatie: innovatie, proactiviteit, risicobereidheid; openheid | Lumpkin & Dess (1996); Bolton & Lane (2012); Goldberg (1999, IPIP) |
| Verbinder | Extraversie, sociale vaardigheden, netwerkgedrag, klant- en verkoopgerichtheid | Baron & Markman (2003); Goldberg (1999, IPIP) |
| Organisator | Zorgvuldigheid, planning en sturing, financieel overzicht (de "manager") | Gerber (1995); Goldberg (1999, IPIP) |
| Vakspecialist | Vakmanschap, kwaliteitsgerichtheid, zelf doen (de "technicus" of "craftsman") | Smith (1967); Gerber (1995) |

Bestand: `src/lib/instruments/profiel.ts`. Elk item heeft een zelf-versie en een versie voor de 360° feedback.

## 2. QuickScan (24 items)

Vier thema's van elk 6 items, over de afgelopen 3 maanden. Een hoge score is gunstig. De drempels zijn: groen ≥ 70, oranje 50 tot 69, rood < 50. Die drempels zijn een praktische eerste keuze en moeten na validatie worden herijkt.

| Thema | Geïnspireerd op |
|---|---|
| Balans werk en privé | Werk-thuisinterferentie (Geurts e.a., 2005, SWING) |
| Geld en financiën | Financieel overzicht en geletterdheid van mkb-ondernemers |
| Gezond ondernemen | Uitputting en bevlogenheid (Schaufeli e.a.; UBOS, UWES, BAT) |
| Grip en controle | Tijd- en prioriteitenmanagement (Claessens e.a., 2007) |

De QuickScan is geen medische of psychologische diagnose. Bij rood op "Gezond ondernemen" verwijst het advies naar de coach en, bij klachten, naar de huisarts.

## 3. Kernwaarden

Een kaartsortering in vier stappen: kiezen (8 tot 20), aanscherpen (4 tot 8 kernwaarden), betekenis geven en het kompas schrijven. Elke waarde is ingedeeld bij een van de vier hogere-orde dimensies van Schwartz (1992; Schwartz e.a., 2012): openheid voor verandering, zelfversterking, behoud en zelfoverstijging. Zo ontstaat een waardenbalans.

## 4. Adviesmotor

`src/lib/advice.ts` is regelgebaseerd en uitlegbaar. Elke actie heeft een "waarom" dat verwijst naar de uitkomst waar ze uit voortkomt. Rode thema's gaan voor (prioriteit 1), daarna volgen rol, stijl en aandachtspunten. Coaches kunnen de teksten en regels hier aanpassen.

## 5. Verdieping en plan (reflectie-instrumenten)

Deze onderdelen zijn reflectie- en planningsinstrumenten uit de coachingspraktijk. Ze meten niets en hebben geen normscores. Ze hoeven dus niet psychometrisch gevalideerd te worden, maar het is wel goed om te weten waar ze vandaan komen.

| Onderdeel | Herkomst |
|---|---|
| Levenswiel (8 gebieden, toen, nu en straks, 0 tot 10) | Wheel of Life, een veelgebruikt instrument in de coachingspraktijk |
| Leiderschap-ikigai (4 cirkels, 4 overlappingen, kern) | Vrij naar het ikigai-model: waarden, talenten, energie en bijdrage |
| Drieluik (verleden, heden, toekomst; zakelijk en privé) | Narratieve en visuele coachingsmethode (beelden en betekenis) |
| Doelen met SMARTI-planningspiramide | SMART-doelen (Doran, 1981), aangevuld met Inspirerend; doelen per horizon (3 jaar, 1 jaar, kwartaal) |
| Mijn verhaal | Narratieve zelfbeschrijving in de ik-vorm |

## Validatieplan (aanbevolen)

1. **Pilot** met minimaal 150 tot 200 ondernemers. Tegelijk een korte gevalideerde referentievragenlijst afnemen, bijvoorbeeld de IPIP Big Five (vrij te gebruiken).
2. **Betrouwbaarheid:** Cronbach's alfa of McDonald's omega per schaal (streefwaarde ≥ 0,70). Zwakke items vervangen.
3. **Structuur:** confirmatieve factoranalyse (passen de items bij hun stijl of thema?).
4. **Convergente validiteit:** correlaties met de referentievragenlijst (bijvoorbeeld Organisator met zorgvuldigheid).
5. **Test-hertest** na 4 tot 6 weken met een subgroep.
6. **Normering:** scores eventueel omzetten naar percentielen ten opzichte van de pilotgroep, en de QuickScan-drempels herijken.

Het versienummer van het instrument wordt per afname opgeslagen (`instrument_version`), zodat uitkomsten van verschillende versies uit elkaar te houden zijn.

## Literatuur

- Doran, G. T. (1981). There's a S.M.A.R.T. way to write management's goals and objectives. *Management Review, 70*(11), 35–36.

- Baron, R. A., & Markman, G. D. (2003). Beyond social capital: The role of entrepreneurs' social competence in their financial success. *Journal of Business Venturing, 18*(1), 41–60.
- Bolton, D. L., & Lane, M. D. (2012). Individual entrepreneurial orientation: Development of a measurement instrument. *Education + Training, 54*(2/3), 219–233.
- Claessens, B. J. C., van Eerde, W., Rutte, C. G., & Roe, R. A. (2007). A review of the time management literature. *Personnel Review, 36*(2), 255–276.
- Gerber, M. E. (1995). *The E-Myth Revisited*. HarperCollins.
- Geurts, S. A. E., e.a. (2005). Work-home interaction from a work psychological perspective: Development and validation of a new questionnaire, the SWING. *Work & Stress, 19*(4), 319–339.
- Goldberg, L. R. (1999). A broad-bandwidth, public-domain personality inventory measuring the lower-level facets of several five-factor models. In *Personality Psychology in Europe* (Vol. 7, pp. 7–28).
- Lumpkin, G. T., & Dess, G. G. (1996). Clarifying the entrepreneurial orientation construct and linking it to performance. *Academy of Management Review, 21*(1), 135–172.
- Schaufeli, W. B., De Witte, H., & Desart, S. (2020). *Burnout Assessment Tool (BAT): Handleiding*. KU Leuven.
- Schwartz, S. H. (1992). Universals in the content and structure of values. *Advances in Experimental Social Psychology, 25*, 1–65.
- Schwartz, S. H., e.a. (2012). Refining the theory of basic individual values. *Journal of Personality and Social Psychology, 103*(4), 663–688.
- Smith, N. R. (1967). *The Entrepreneur and His Firm*. Michigan State University.
