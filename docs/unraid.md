# Hosten op Unraid

Deze handleiding zet de site op een Unraid-server via de Docker-interface van Unraid (tabblad **Docker**, **Add Container**). Je hebt twee containers nodig:

| Container | Wat | Image |
|---|---|---|
| `eo-db` | De database (PostgreSQL) | `postgres:17-alpine` |
| `energiekondernemen` | De site en de persoonlijke omgeving | `ghcr.io/reonsmits/energiekondernemen:latest` |

Voor de demo komen er nog twee bij: `eo-demo-db` en `energiekondernemen-demo`. Zie [stap 9](#9-de-demo-ernaast).

De Docker-interface van Unraid kan zelf geen image bouwen. GitHub doet dat: bij elke push naar `main` (en voorlopig naar de werkbranch) bouwt de workflow `.github/workflows/docker-image.yml` twee images en zet ze in de GitHub Container Registry:

- `ghcr.io/reonsmits/energiekondernemen:latest` voor de site
- `ghcr.io/reonsmits/energiekondernemen:demo` voor de demo

Wat je nodig hebt:

- Unraid 6.12 of nieuwer, met Docker aan
- Een cache-pool (SSD) voor de database
- Een domeinnaam, bijvoorbeeld `portaal.energiekondernemen.nl`, en een mailprovider (SMTP)

## 1. De image beschikbaar maken

De eerste keer:

1. Open op GitHub de repository, tabblad **Actions**. Wacht tot de workflow **Docker-image** groen is (een paar minuten).
2. Klik op je profiel, **Your profile**, tabblad **Packages**. Daar staat nu `energiekondernemen`.
3. Omdat de repository privé is, is de image dat ook. Unraid kan hem dan niet zomaar ophalen. Kies één van beide:
   - **Eenvoudig:** open het package, **Package settings**, **Change visibility**, **Public**. Iedereen kan de image dan downloaden. Er zitten geen wachtwoorden of sleutels in (die vul je pas in Unraid in), wel de programmacode.
   - **Privé houden:** maak op GitHub een token (classic) met alleen het recht `read:packages`. Open in Unraid rechtsboven de **Terminal** en log in met je GitHub-gebruikersnaam en dat token als wachtwoord. Unraid vergeet deze login na een herstart van de server; log dan opnieuw in voordat je een update ophaalt.

```bash
docker login ghcr.io -u reonsmits
```

## 2. Eén keer: een eigen netwerk

De app vindt de database op naam (`eo-db`). Dat werkt alleen in een eigen Docker-netwerk.

1. Ga naar **Settings**, **Docker**. Zet **Enable Docker** op **No** en klik **Apply**.
2. Zet **Advanced View** aan (rechtsboven). Zet **Preserve user defined networks** op **Yes**.
3. Zet **Enable Docker** weer op **Yes** en klik **Apply**.
4. Open de **Terminal** (rechtsboven) en maak het netwerk:

```bash
docker network create eo
```

Dit is de enige keer dat je de terminal nodig hebt.

## 3. De sjablonen klaarzetten

In de map `unraid/` van de repository staan kant-en-klare sjablonen. Daarmee zijn in **Add Container** alle velden al ingevuld, met uitleg erbij.

1. Zorg dat de share **flash** zichtbaar is in het netwerk: **Main**, klik op **Flash**, zet **Export** bij SMB op **Yes**.
2. Kopieer vanaf je computer deze bestanden naar `\\tower\flash\config\plugins\dockerMan\templates-user\` (op een Mac: `smb://tower/flash/config/plugins/dockerMan/templates-user/`). Heet je server anders dan `tower`, gebruik dan die naam.
   - `unraid/my-eo-db.xml`
   - `unraid/my-energiekondernemen.xml`
   - voor de demo ook `unraid/my-eo-demo-db.xml` en `unraid/my-energiekondernemen-demo.xml`

## 4. Geheimen maken

Je hebt een databasewachtwoord en een versleutelingssleutel nodig. Maak ze in de terminal van Unraid (of op je eigen computer):

```bash
openssl rand -hex 24
```

```bash
openssl rand -base64 32
```

De eerste is het databasewachtwoord (alleen letters en cijfers, dus veilig in een adres). De tweede is `APP_ENCRYPTION_KEY`.

**Bewaar beide ook buiten de server**, bijvoorbeeld in een wachtwoordkluis. Zonder `APP_ENCRYPTION_KEY` zijn de gegevens niet meer te lezen, ook niet uit een back-up.

## 5. De database toevoegen

1. Tabblad **Docker**, onderaan **Add Container**.
2. Kies bij **Template** het sjabloon **eo-db**.
3. Controleer:
   - **Network Type:** `eo`
   - **Databasemap:** `/mnt/cache/appdata/energiekondernemen/db`. Gebruik een pad op de cache-pool, niet `/mnt/user/...`: Postgres werkt niet goed op de samengevoegde share van het array.
   - **POSTGRES_PASSWORD:** het databasewachtwoord uit stap 4
4. Klik **Apply**.

## 6. De site toevoegen

1. **Add Container**, sjabloon **energiekondernemen**.
2. Vul in:

| Veld | Waarde |
|---|---|
| Network Type | `eo` |
| Webpoort | `3000`, of een andere vrije poort |
| DATABASE_URL | `postgres://eo:WACHTWOORD@eo-db:5432/eo`, met het databasewachtwoord in plaats van `WACHTWOORD` |
| APP_URL | het publieke adres, bijvoorbeeld `https://portaal.energiekondernemen.nl` |
| APP_ENCRYPTION_KEY | de sleutel uit stap 4 |
| SMTP_URL, MAIL_FROM | gegevens van je mailprovider |
| ADMIN_EMAIL, ADMIN_NAME | jouw adres en naam |
| ANTHROPIC_API_KEY | optioneel, voor de digitale coach |

Onder **Show more settings** staan het model, de daglimiet en de fallback van de digitale coach. Die kunnen blijven staan.

3. Klik **Apply**. Unraid haalt de image op en start de container.
4. Klik op het icoon van de container en kies **Logs**. Je ziet `migraties uitgevoerd` en `beheerder … aangemaakt`.
5. Open `http://<ip-van-je-server>:3000`. Log in via **Inloggen** met je beheerdersadres; de inloglink komt per e-mail.

**Opstarten na een herstart:** zet op het tabblad Docker bij beide containers **Autostart** aan, met `eo-db` boven `energiekondernemen` (slepen kan met het slotje rechtsboven). Staat de database nog niet klaar, dan wacht de app tot 5 minuten. Lukt het daarna nog niet, dan stopt de app en start Docker hem opnieuw.

## 7. Bereikbaar maken met HTTPS

Kies één van beide.

**A. Nginx Proxy Manager** (als je poort 80 en 443 naar je server kunt doorsturen)

1. Installeer **Nginx Proxy Manager** via Apps.
2. Stuur in je router poort 80 en 443 door naar de Unraid-server.
3. Zet bij je domein een A-record naar je publieke IP-adres.
4. Maak in Nginx Proxy Manager een **Proxy Host** aan:
   - Domain: `portaal.energiekondernemen.nl`
   - Forward: `http`, IP van de server, poort `3000`
   - Websockets aan
   - Tabblad SSL: nieuw Let's Encrypt-certificaat, Force SSL aan
5. Zet op het tabblad **Advanced** deze regel, anders komen antwoorden van de digitale coach pas aan het eind in beeld:

```
proxy_buffering off;
```

**B. Cloudflare Tunnel** (geen poorten openzetten)

1. Zet je domein bij Cloudflare en maak in Zero Trust een tunnel aan.
2. Installeer de container **cloudflared** via Apps en geef hem het token van de tunnel.
3. Voeg in de tunnel een Public Hostname toe: `portaal.energiekondernemen.nl` naar `http://<ip-van-je-server>:3000`.

Controleer daarna dat **APP_URL** precies het publieke adres is (met `https://`). Inloglinks in de e-mails gebruiken dit adres. Wijzigen gaat via het icoon van de container, **Edit**, **Apply**.

## 8. Bijwerken en back-ups

**Bijwerken.** Na een push naar `main` bouwt GitHub een nieuwe image. Klik daarna op het tabblad Docker op **Check for Updates** en bij `energiekondernemen` op **apply update**. Nieuwe databasemigraties worden bij het opstarten vanzelf uitgevoerd.

**Back-ups.** Installeer via Apps de plugin **User Scripts**. Maak een nieuw script, plak dit erin en zet het op **Scheduled Daily**:

```bash
#!/bin/bash
mkdir -p /mnt/user/backups/energiekondernemen
docker exec eo-db pg_dump -U eo eo | gzip > /mnt/user/backups/energiekondernemen/eo-$(date +%F).sql.gz
find /mnt/user/backups/energiekondernemen -name 'eo-*.sql.gz' -mtime +30 -delete
```

Dat bewaart 30 dagen. Zet de map `backups` ook buiten de server, bijvoorbeeld met een versleutelde back-up naar een andere locatie.

**Terugzetten** gaat in een lege database, met dezelfde `APP_ENCRYPTION_KEY`. Stop eerst `energiekondernemen` op het tabblad Docker. Daarna in de terminal (pas de datum aan):

```bash
docker exec eo-db dropdb -U eo eo && docker exec eo-db createdb -U eo eo
```

```bash
gunzip -c /mnt/user/backups/energiekondernemen/eo-2026-12-10.sql.gz | docker exec -i eo-db psql -U eo eo
```

Start daarna `energiekondernemen` weer.

## 9. De demo ernaast

De demo heeft een eigen database, sleutel en poort. Gebruik **nooit** de database van de echte site voor de demo.

1. Maak voor de demo een nieuw databasewachtwoord en een nieuwe sleutel (stap 4).
2. **Add Container**, sjabloon **eo-demo-db**. Vul het wachtwoord in en controleer dat de databasemap `/mnt/cache/appdata/energiekondernemen-demo/db` is. **Apply**.
3. **Add Container**, sjabloon **energiekondernemen-demo**. Vul in:
   - **DATABASE_URL:** `postgres://eo:WACHTWOORD@eo-demo-db:5432/eo`
   - **APP_URL:** bijvoorbeeld `https://demo.energiekondernemen.nl`
   - **APP_ENCRYPTION_KEY:** de nieuwe sleutel
   - **ANTHROPIC_API_KEY:** leeg laten. Dan antwoordt de digitale coach met vooraf geschreven voorbeelden. Met een sleutel gebruikt de demo echte AI en betaal je voor elk bericht van bezoekers.
4. **Apply**, en maak in Nginx Proxy Manager of de tunnel een tweede host aan naar poort `3001`.

Wat de demo doet:

- Op `/inloggen` kies je ondernemer, coach of beheerder en ben je direct binnen.
- Sanne de Vries heeft alle stappen doorlopen, Mark Jansen is halverwege en Fatima El Amrani is net begonnen. Coach Eva Bakker begeleidt ze alle drie.
- Er wordt nooit mail verstuurd.
- Bij elke start en elke 24 uur worden de demo-accounts teruggezet.
- Een balk bovenaan elke pagina meldt dat het een demo is, en zoekmachines worden geweerd.

## Problemen oplossen

| Probleem | Oplossing |
|---|---|
| Unraid kan de image niet ophalen (`denied` of `unauthorized`) | Maak het package openbaar, of log opnieuw in met `docker login ghcr.io` (stap 1) |
| Netwerk `eo` staat niet in de lijst | Stap 2 opnieuw; controleer **Preserve user defined networks** |
| Logboek: `password authentication failed` | Het wachtwoord in DATABASE_URL is niet gelijk aan POSTGRES_PASSWORD van de database |
| Logboek: `database nog niet bereikbaar (ENOTFOUND)` | De database heet niet `eo-db`, of staat niet in het netwerk `eo` |
| Logboek: `APP_ENCRYPTION_KEY moet 32 bytes zijn` | Maak de sleutel opnieuw met `openssl rand -base64 32` en plak hem zonder spaties |
| Inloglink wijst naar `localhost` | APP_URL aanpassen via **Edit** |
| Geen mail | Bekijk de **Logs**; zonder SMTP_URL staan mails alleen in het logboek |
| Digitale coach antwoordt in één keer | `proxy_buffering off;` in de proxy zetten |
| Poort al in gebruik | Kies een andere **Webpoort** |

## Liever met Docker Compose?

Dat kan ook: installeer de plugin **Docker Compose Manager**, zet de code in `/mnt/cache/appdata/energiekondernemen`, vul `.env` in (met `DB_DATA=/mnt/cache/appdata/energiekondernemen/db`) en start met:

```bash
docker compose up -d --build
```

Zie de README voor de variabelen.
