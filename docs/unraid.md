# Hosten op Unraid

Deze handleiding zet de site op Unraid als **stack in Compose Manager**. De stack staat op het tabblad Docker, onder de containers. Unraid bouwt niets zelf. De images komen kant-en-klaar van GitHub: bij elke push naar `main` (en voorlopig naar de werkbranch) bouwt de workflow `.github/workflows/docker-image.yml` ze opnieuw.

| Image | Waarvoor |
|---|---|
| `ghcr.io/reonsmits/energiekondernemen:latest` | De site en de persoonlijke omgeving |
| `ghcr.io/reonsmits/energiekondernemen:demo` | De demo met verzonnen gegevens |

Wat je per stack krijgt:

| Container | Wat |
|---|---|
| `energiekondernemen` | De app, op poort 3000 van de server. Je reverse proxy wijst hierheen. |
| `eo-db` | De database (PostgreSQL). Alleen bereikbaar binnen de stack, geen poort naar buiten. |

De bestanden staan in de repository in `unraid/compose/`:

| Bestand | Waar het heen gaat |
|---|---|
| `site.compose.yml` | Stack `energiekondernemen`, Compose File |
| `site.env` | Stack `energiekondernemen`, Env File |
| `demo.compose.yml` | Stack `energiekondernemen-demo`, Compose File |
| `demo.env` | Stack `energiekondernemen-demo`, Env File |

## 1. De image beschikbaar maken

De repository is privé, dus het package met de images is dat ook. Unraid kan het dan niet zomaar ophalen. Kies één van beide:

- **Eenvoudig:** ga op GitHub naar je profiel, **Packages**, `energiekondernemen`, **Package settings**, **Change visibility**, **Public**. Iedereen kan de image dan downloaden. Er zitten geen wachtwoorden of sleutels in (die staan alleen in de Env File op je server), wel de programmacode.
- **Privé houden:** maak op GitHub een token (classic) met alleen het recht `read:packages`. Log in de **Terminal** van Unraid in met je GitHub-gebruikersnaam en dat token als wachtwoord. Unraid vergeet deze login na een herstart van de server; log dan opnieuw in voordat je een update ophaalt.

```bash
docker login ghcr.io -u reonsmits
```

## 2. Geheimen maken

Open de **Terminal** van Unraid (of een terminal op je eigen computer) en maak een databasewachtwoord:

```bash
openssl rand -hex 24
```

En een versleutelingssleutel:

```bash
openssl rand -base64 32
```

**Bewaar beide ook buiten de server**, bijvoorbeeld in een wachtwoordkluis. Zonder de sleutel zijn de gegevens niet meer te lezen, ook niet uit een back-up.

## 3. De images ophalen

Haal de images eerst los op. Dan zie je meteen of Unraid erbij kan. Open de **Terminal** (rechtsboven in Unraid):

```bash
docker pull ghcr.io/reonsmits/energiekondernemen:latest
```

```bash
docker pull postgres:17-alpine
```

Voor de demo ook:

```bash
docker pull ghcr.io/reonsmits/energiekondernemen:demo
```

Zie je `Status: Downloaded newer image`, dan is het gelukt. Zie je `denied` of `unauthorized`, ga dan terug naar stap 1.

Later haal je nieuwe versies op met **Update Stack** (stap 6); dan is de terminal niet meer nodig.

## 4. De stack aanmaken

1. Tabblad **Docker**, onderaan bij Compose: **Add New Stack**. Noem hem `energiekondernemen`.
2. Klik op het tandwiel van de stack en kies **Edit Stack**, **Compose File**. Plak de inhoud van `unraid/compose/site.compose.yml` en sla op.
3. Kies **Edit Stack**, **Env File**. Plak de inhoud van `unraid/compose/site.env` en vul in:

| Variabele | Waarde |
|---|---|
| `APP_URL` | het publieke adres zoals je reverse proxy het aanbiedt, met `https://` |
| `APP_PORT` | een vrije poort op de server, standaard `3000` |
| `POSTGRES_PASSWORD` | het wachtwoord uit stap 2 |
| `APP_ENCRYPTION_KEY` | de sleutel uit stap 2 |
| `DB_DATA` | standaard `/mnt/cache/appdata/energiekondernemen/db`. Gebruik een pad op de cache-pool, niet `/mnt/user/...`: Postgres werkt niet goed op de samengevoegde share van het array. |
| `SMTP_URL`, `MAIL_FROM` | gegevens van je mailprovider |
| `CONTACT_FORM_TO` | adres waar het contactformulier naartoe gaat; leeg is het info-adres |
| `ADMIN_EMAIL`, `ADMIN_NAME` | jouw adres en naam |
| `ANTHROPIC_API_KEY` | optioneel, voor de digitale coach |

4. Klik **Compose Up**. Unraid haalt de images op en start beide containers.
5. Zet **Autostart** van de stack aan.
6. Klik bij de container `energiekondernemen` op het icoon en kies **Logs**. Je ziet `migraties uitgevoerd` en `beheerder … aangemaakt`.

## 5. De reverse proxy

Laat je reverse proxy het domein doorsturen naar `http://<ip-van-je-server>:3000` (of de poort die je bij `APP_PORT` koos).

Twee dingen zijn belangrijk:

- **Streaming niet bufferen.** Anders komen antwoorden van de digitale coach pas aan het eind in beeld. Bij Nginx Proxy Manager of SWAG zet je in de geavanceerde instellingen van de host:

```
proxy_buffering off;
```

  De app stuurt ook zelf de header `X-Accel-Buffering: no` mee. Bij Caddy en Traefik is niets extra nodig.

- **APP_URL moet precies het publieke adres zijn**, met `https://`. Inloglinks in de e-mails gebruiken dit adres, en de sessiecookie wordt alleen dan als beveiligd gemarkeerd. Na een wijziging in de Env File: **Compose Up**.

Staat je reverse proxy zelf in een Docker-netwerk (bijvoorbeeld `proxynet`) en wil je de poort niet op de server openzetten? Voeg dan in de Compose File aan de service `app` dit toe, haal het blok `ports` weg en laat de proxy doorsturen naar `http://energiekondernemen:3000`:

```yaml
    networks:
      - default
      - proxynet
```

En onderaan de Compose File:

```yaml
networks:
  proxynet:
    external: true
```

Log daarna in via `https://<jouw-domein>/inloggen` met je beheerdersadres; de inloglink komt per e-mail.

## 6. Bijwerken

Na een push naar `main` bouwt GitHub nieuwe images (een paar minuten, zichtbaar op GitHub onder **Actions**). Klik daarna bij de stack op **Update Stack**. Compose Manager haalt de nieuwe images op en start de containers opnieuw. Nieuwe databasemigraties worden bij het opstarten vanzelf uitgevoerd.

### Automatisch bijwerken

Zo komt elke wijziging die op `main` landt vanzelf op de server: GitHub bouwt de image, Unraid haalt hem op.

1. Controleer eerst waar Compose Manager de stack bewaart. Je moet `docker-compose.yml` en `.env` zien:

```bash
ls -a /boot/config/plugins/compose.manager/projects/energiekondernemen
```

2. Installeer via Apps de plugin **User Scripts** (als je die nog niet hebt).
3. **Add New Script**, naam `energiekondernemen-update`. Plak de inhoud van `unraid/auto-update.sh`.
4. Kies bij het schema **Custom** en vul `*/15 * * * *` in (elk kwartier).
5. Klik één keer **Run Script** om te testen. Je ziet `Geen nieuwe versie` of `Bijgewerkt naar …`.

Het script doet alleen iets als er echt een nieuwe image is. Dan maakt het eerst een back-up van de database (`eo-voor-update-….sql.gz` in de map met back-ups) en start het daarna de app opnieuw. Lukt de back-up niet, dan wordt er niet bijgewerkt. De database-container zelf wordt niet vervangen.

Let op: elke push naar `main` (en voorlopig ook naar de werkbranch) gaat dan binnen ongeveer 20 minuten live. Zet wijzigingen dus pas op `main` als ze klaar zijn. Haal na de samenvoeging de werkbranch uit `.github/workflows/docker-image.yml`.

## 7. Back-ups

Installeer via Apps de plugin **User Scripts**. Maak een nieuw script, plak dit erin en zet het op **Scheduled Daily**:

```bash
#!/bin/bash
mkdir -p /mnt/user/backups/energiekondernemen
docker exec eo-db pg_dump -U eo eo | gzip > /mnt/user/backups/energiekondernemen/eo-$(date +%F).sql.gz
find /mnt/user/backups/energiekondernemen -name 'eo-*.sql.gz' -mtime +30 -delete
```

Dat bewaart 30 dagen. Zet de map `backups` ook buiten de server, bijvoorbeeld met een versleutelde back-up naar een andere locatie. Bewaar de Env File (met de sleutel) apart van de back-ups.

**Terugzetten** gaat in een lege database, met dezelfde `APP_ENCRYPTION_KEY`. Stop eerst de container `energiekondernemen` op het tabblad Docker. Maak in de terminal de database leeg:

```bash
docker exec eo-db dropdb -U eo eo && docker exec eo-db createdb -U eo eo
```

Zet de back-up terug (pas de datum aan):

```bash
gunzip -c /mnt/user/backups/energiekondernemen/eo-2026-12-10.sql.gz | docker exec -i eo-db psql -U eo eo
```

Start daarna `energiekondernemen` weer.

## 8. De demo ernaast

De demo is een tweede stack met een eigen database, sleutel en poort. Gebruik **nooit** de database of sleutel van de echte site.

1. Maak nieuwe geheimen (stap 2).
2. **Add New Stack**, naam `energiekondernemen-demo`.
3. Compose File: `unraid/compose/demo.compose.yml`. Env File: `unraid/compose/demo.env`, met de nieuwe geheimen en het publieke adres van de demo.
4. **Compose Up**, en laat je reverse proxy het demodomein doorsturen naar poort `3001`.

Wat de demo doet:

- Op `/inloggen` kies je ondernemer, coach of beheerder en ben je direct binnen.
- Sanne de Vries heeft alle stappen doorlopen, Mark Jansen is halverwege en Fatima El Amrani is net begonnen. Coach Eva Bakker begeleidt ze alle drie.
- Er wordt nooit mail verstuurd.
- Zonder `ANTHROPIC_API_KEY` antwoordt de digitale coach met vooraf geschreven voorbeelden. Met een sleutel gebruikt de demo echte AI en betaal je voor elk bericht van bezoekers.
- Bij elke start en elke 24 uur worden de demo-accounts teruggezet.
- Een balk bovenaan elke pagina meldt dat het een demo is, en zoekmachines worden geweerd.

## 9. Demo-accounts op de normale site

Wil je iemand de omgeving laten zien zonder een tweede stack, bijvoorbeeld zolang de mail nog niet werkt? Zet dan een toegangscode in de Env File van de echte stack:

1. Maak een code: `openssl rand -hex 6` (minimaal 8 tekens).
2. **Edit Stack** > **Env File**: `DEMO_CODE=<de code>`. Heb je de Compose File van vóór deze versie, voeg dan bij `app` > `environment` de regel `DEMO_CODE: ${DEMO_CODE:-}` toe.
3. **Compose Up**. In de **Logs** staat `[demo] demo-accounts klaargezet (inloggen met DEMO_CODE)`.
4. Op `/inloggen` klap je **Demo bekijken met een toegangscode** open, vul je de code in en kies je **Als ondernemer** of **Als coach**.

De demo-accounts staan los van de echte accounts: de demo-coach ziet alleen de demo-ondernemers, er is geen demo-beheerder en demo-accounts versturen nooit mail. Maak `DEMO_CODE` leeg en doe **Compose Up** om ze weer te verwijderen.

**Zelf inloggen zonder werkende mail:** laat `SMTP_URL` leeg. Vraag dan op `/inloggen` een link aan met het `ADMIN_EMAIL`-adres; de inloglink staat in de **Logs** van `energiekondernemen` (regel `[mail] (geen SMTP_URL ingesteld)`). Kopieer die link naar je browser. Hij is 30 minuten geldig.

## Problemen oplossen

| Probleem | Oplossing |
|---|---|
| `denied` of `unauthorized` bij het ophalen van de image | Maak het package openbaar, of log opnieuw in met `docker login ghcr.io` (stap 1) |
| `vul POSTGRES_PASSWORD in` (of een andere variabele) | Die waarde ontbreekt in de Env File |
| Logboek: `password authentication failed` | Het wachtwoord is gewijzigd nadat de database is aangemaakt. Zet het oude terug, of begin met een lege databasemap |
| Logboek: `APP_ENCRYPTION_KEY moet 32 bytes zijn` | Maak de sleutel opnieuw met `openssl rand -base64 32` en plak hem zonder spaties |
| Inloglink wijst naar `localhost` of het verkeerde adres | `APP_URL` in de Env File aanpassen en **Compose Up** |
| Geen mail | Bekijk de **Logs**; zonder `SMTP_URL` staan mails (ook inloglinks) alleen in het logboek |
| Foutmelding bij inloggen terwijl `SMTP_URL` is ingevuld | De mailserver weigert. Controleer adres, poort en wachtwoord, of maak `SMTP_URL` tijdelijk leeg en haal de inloglink uit de **Logs** (stap 9) |
| Digitale coach antwoordt in één keer | `proxy_buffering off;` in de reverse proxy zetten |
| Poort al in gebruik | Kies een andere `APP_PORT` |

## Zonder Compose Manager

In `unraid/` staan ook sjablonen voor **Add Container** (`my-eo-db.xml`, `my-energiekondernemen.xml` en de demo-varianten). Kopieer ze naar `config/plugins/dockerMan/templates-user/` op de share **flash**. Maak dan eerst in de terminal een netwerk met `docker network create eo` en zet onder **Settings**, **Docker** de optie **Preserve user defined networks** aan.
