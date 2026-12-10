# AVG: wat de site regelt en wat jij nog moet regelen

De website en de omgeving zijn gebouwd volgens privacy by design. Een deel van de AVG is organisatie en papierwerk; dat kan software niet voor je doen. Laat de privacyverklaring vóór livegang toetsen door een jurist of privacy-adviseur.

## Wat de software al doet

| Onderwerp | Hoe |
|---|---|
| Privacyverklaring | Wie via een uitnodiging binnenkomt, gaat bij de eerste keer inloggen akkoord met de privacyverklaring (datum en versie vastgelegd, ook in het logboek). Zonder akkoord geen toegang tot de omgeving |
| Versleuteling | Antwoorden, teksten, notities, coachadvies, gesprekken, e-mailadressen van feedbackgevers en hun links (voor de herinneringen) met AES-256-GCM in de database |
| Toegang | Inloggen met eenmalige inloglinks; een coach ziet alleen eigen ondernemers; elke inzage door een coach in het logboek |
| Na het traject | De coach rondt het traject af; daarna houdt de ondernemer toegang tot de eigen omgeving, en de coach kijkt mee, tenzij de ondernemer dat zelf uitzet (opt-out, ook weer aan te zetten). Elke wijziging in het logboek |
| Reflecties | Versleuteld, met de terugkoppeling erop; de ondernemer verwijdert elke reflectie zelf; een maandelijkse herinnering alleen als de ondernemer die aanzet. Terugkoppeling door AI alleen met toestemming voor de digitale coach, anders op vaste regels. Een gespreksverzoek stuurt de coach alleen wat de ondernemer er zelf bij schrijft |
| Gezondheidsgegevens (art. 9) | Alleen na uitdrukkelijke toestemming; intrekken in Privacy en gegevens wist het gegeven direct |
| Digitale coach | Alleen na aparte toestemming; geen e-mailadres, gezondheidsgegevens of privédrieluik naar de AI |
| Persoonlijk profiel (AI) | Alleen met toestemming voor de digitale coach en alleen als de ondernemer erom vraagt. Versleuteld opgeslagen, uit te zetten, en gewist bij het intrekken van de toestemming. In een gedeelde versie zonder welzijn geen portret en inzichten |
| Schrijfhulp | Voor de ondernemer alleen met toestemming voor de digitale coach. De schrijfhulp van de coach stuurt het profiel van de ondernemer alleen mee als de ondernemer toestemming voor AI gaf, anders alleen de voornaam en de steekwoorden van de coach. Voorstellen worden niet opgeslagen tot iemand ze zelf bewaart |
| Profiel delen | Uit tot de ondernemer het aanzet; zelfgekozen wachtwoord (scrypt); blokkade na 5 foute pogingen; zelf te kiezen wat zichtbaar is; logboek van bekijken |
| Inzage en overdraagbaarheid | Download van alle gegevens als JSON, inclusief logboek |
| Verwijdering | Account met alle gegevens verwijderen in Privacy en gegevens |
| Opslagbeperking | Dagelijks: verlopen sessies, inloglinks en deellinks weg; e-mailadressen en links van feedbackgevers gewist na invullen of verlopen; hooguit twee automatische herinneringen |
| Cookies | Alleen functionele cookies (`eo_session`, `eo_profiel`), geen tracking, geen externe diensten of lettertypen. Daarom is geen cookiemelding nodig |
| Pagina's | `/privacy` (privacyverklaring) en `/cookies` (cookieverklaring), gelinkt in de voettekst, bij het contactformulier en in de omgeving |

## Wat je nog moet invullen of regelen

1. **Gegevens in de privacyverklaring:** vul in `src/lib/site.ts` bij `legal` het KvK-nummer en vestigingsadres in. Controleer de tekst bij `hosting`.
2. **Verwerkersovereenkomsten** met:
   - je e-mailprovider (SMTP);
   - Anthropic, als je de digitale coach gebruikt (hun Data Processing Addendum geldt via de Commercial Terms van de API);
   - eventuele andere partijen die bij de gegevens kunnen, zoals een externe back-uplocatie of een beheerder van de server.
3. **Coaches:** laat elke coach een geheimhoudingsverklaring tekenen. Zelfstandige coaches die buiten jouw opdracht met gegevens werken, worden mogelijk zelf verantwoordelijk; leg de rolverdeling vast.
4. **Verzekeraars:** de privacyverklaring zegt dat je vooraf met de ondernemer afspreekt welke informatie naar een verzekeraar of opdrachtgever gaat. Controleer dat dit klopt met de praktijk en leg het vast in je trajectafspraken.
5. **Logbestanden van de reverse proxy:** de verklaring noemt maximaal 30 dagen. Stel de logrotatie van je reverse proxy daarop in.
6. **Bewaartermijn van accounts:** de verklaring belooft verwijdering uiterlijk twee jaar na afloop van een traject. De software verwijdert accounts niet automatisch; doe dit periodiek via Beheer, of vraag om een automatische opschoning.
7. **Register van verwerkingen:** verplicht bij structurele verwerking van gezondheidsgegevens. De tabellen in `/privacy` zijn een goede basis: per verwerking doel, gegevens, grondslag, ontvangers en bewaartermijn.
8. **DPIA:** bij het verwerken van gezondheidsgegevens en persoonlijkheidsprofielen van kwetsbare mensen is een gegevensbeschermingseffectbeoordeling verstandig en mogelijk verplicht. Laat dit beoordelen.
9. **Datalekprocedure:** spreek af wie wat doet bij een lek (melden bij de Autoriteit Persoonsgegevens binnen 72 uur, betrokkenen informeren, alles vastleggen in een datalekregister).
10. **Back-ups:** bewaar back-ups versleuteld en buiten de server, en bewaar `APP_ENCRYPTION_KEY` apart van de back-ups.
11. **Wijzigingen:** pas bij een inhoudelijke wijziging van de privacyverklaring `privacyVersion` en `privacyDate` in `src/lib/site.ts` aan.
