# Hosten op Unraid

Deze handleiding zet de site op een Unraid-server met Docker Compose. Daarna staat er optioneel een tweede installatie naast: de demo.

Wat je nodig hebt:

- Unraid 6.12 of nieuwer, met Docker aan (tabblad Docker)
- Een cache-pool (SSD). De database staat daar sneller en veiliger dan op het array
- Een domeinnaam, bijvoorbeeld `portaal.energiekondernemen.nl`, en een mailprovider (SMTP)

## 1. Docker Compose installeren

Unraid heeft Docker, maar geen Docker Compose. Dat komt met een plugin.

1. Open **Apps** (Community Applications).
2. Zoek **Docker Compose Manager** en installeer die.
3. Open daarna rechtsboven het **Terminal**-icoon en controleer:

```bash
docker compose version
```

## 2. De code op de server zetten

Alles komt in `appdata` op de cache-pool. Controleer eerst of git er is:

```bash
git --version
```

Ontbreekt git, kopieer de map dan vanaf je computer naar de share `appdata` (via de netwerkshare) en sla de clone hieronder over.

De repository is privé. Maak op GitHub een fine-grained token met alleen leesrechten op deze repository (Settings, Developer settings, Personal access tokens). Git vraagt bij het clonen om je gebruikersnaam en dat token als wachtwoord.

```bash
mkdir -p /mnt/cache/appdata && cd /mnt/cache/appdata
```

```bash
git clone https://github.com/reonsmits/energiekondernemen.git
```

```bash
cd /mnt/cache/appdata/energiekondernemen && git checkout claude/pensive-heisenberg-twjrs8
```

Is die branch inmiddels samengevoegd, gebruik dan `main`.

## 3. Instellen

```bash
cp .env.example .env
```

Maak twee geheimen aan:

```bash
openssl rand -base64 32
```

```bash
openssl rand -base64 24
```

De eerste is `APP_ENCRYPTION_KEY`, de tweede `POSTGRES_PASSWORD`. Open `.env` (met `nano .env`, opslaan met Ctrl+O, sluiten met Ctrl+X) en vul in:

| Variabele | Waarde |
|---|---|
| `APP_URL` | `https://portaal.energiekondernemen.nl` |
| `POSTGRES_PASSWORD` | de tweede uitkomst hierboven |
| `APP_ENCRYPTION_KEY` | de eerste uitkomst hierboven |
| `DB_DATA` | `/mnt/cache/appdata/energiekondernemen/db` |
| `APP_PORT` | een vrije poort, bijvoorbeeld `3000` |
| `SMTP_URL`, `MAIL_FROM` | gegevens van je mailprovider |
| `ADMIN_EMAIL`, `ADMIN_NAME` | jouw adres en naam |
| `ANTHROPIC_API_KEY` | optioneel, voor de digitale coach |

**Bewaar `APP_ENCRYPTION_KEY` ook buiten de server**, bijvoorbeeld in een wachtwoordkluis. Zonder die sleutel zijn de gegevens niet meer te lezen, ook niet uit een back-up.

Gebruik voor `DB_DATA` een pad op de cache-pool (`/mnt/cache/...`), niet op `/mnt/user/...`. Postgres werkt niet goed op de samengevoegde share van het array.

## 4. Starten

```bash
docker compose up -d --build
```

De eerste build duurt een paar minuten. Bekijk daarna het logboek:

```bash
docker compose logs -f app
```

Je ziet `migraties uitgevoerd` en `beheerder … aangemaakt`. Stop het logboek met Ctrl+C. De site draait nu op `http://<ip-van-je-server>:3000`.

Beide containers staan nu ook op het tabblad Docker. Ze starten vanzelf mee als Unraid opnieuw opstart (`restart: unless-stopped`). In het menu van Compose Manager kun je de stack ook toevoegen en op autostart zetten. Dat is niet nodig.

## 5. Bereikbaar maken met HTTPS

Kies één van beide.

**A. Nginx Proxy Manager** (als je poort 80 en 443 naar je server kunt doorsturen)

1. Installeer **Nginx Proxy Manager** via Apps.
2. Stuur in je router poort 80 en 443 door naar de Unraid-server.
3. Zet bij je domein een A-record naar je publieke IP-adres.
4. Maak in Nginx Proxy Manager een Proxy Host aan:
   - Domain: `portaal.energiekondernemen.nl`
   - Forward: `http`, IP van de server, poort `3000`
   - Websockets aan
   - Tabblad SSL: nieuw Let's Encrypt-certificaat, Force SSL aan
5. Zet op het tabblad Advanced deze regel, anders komen antwoorden van de digitale coach pas aan het eind in beeld:

```
proxy_buffering off;
```

**B. Cloudflare Tunnel** (geen poorten openzetten, werkt ook achter een provider die dat niet toestaat)

1. Zet je domein bij Cloudflare en maak in Zero Trust een tunnel aan.
2. Installeer de container **cloudflared** via Apps en geef hem het token van de tunnel.
3. Voeg in de tunnel een Public Hostname toe: `portaal.energiekondernemen.nl` naar `http://<ip-van-je-server>:3000`.

Controleer daarna dat `APP_URL` in `.env` precies het publieke adres is (met `https://`). Inloglinks in de e-mails gebruiken dit adres en de sessiecookie wordt alleen dan als beveiligd gemarkeerd. Na een wijziging in `.env`:

```bash
docker compose up -d
```

## 6. Back-ups

Maak elke nacht een dump van de database. Installeer via Apps de plugin **User Scripts**, maak een nieuw script en zet het op een schema (bijvoorbeeld Daily):

```bash
#!/bin/bash
cd /mnt/cache/appdata/energiekondernemen || exit 1
mkdir -p /mnt/user/backups/energiekondernemen
docker compose exec -T db pg_dump -U eo eo | gzip > /mnt/user/backups/energiekondernemen/eo-$(date +%F).sql.gz
find /mnt/user/backups/energiekondernemen -name 'eo-*.sql.gz' -mtime +30 -delete
```

Dat bewaart 30 dagen. Zet de map `backups` ook buiten de server, bijvoorbeeld met een versleutelde back-up naar een andere locatie. Gebruik je andere waarden voor `POSTGRES_USER` of `POSTGRES_DB`, pas `eo eo` dan aan.

Terugzetten van een back-up gaat in een lege database, met dezelfde `APP_ENCRYPTION_KEY` in `.env`. Stop eerst de app:

```bash
docker compose stop app
```

Maak de database leeg:

```bash
docker compose exec -T db dropdb -U eo eo && docker compose exec -T db createdb -U eo eo
```

Zet de back-up terug (pas de datum aan):

```bash
gunzip -c /mnt/user/backups/energiekondernemen/eo-2026-12-10.sql.gz | docker compose exec -T db psql -U eo eo
```

Start de app weer:

```bash
docker compose start app
```

## 7. Bijwerken

```bash
cd /mnt/cache/appdata/energiekondernemen && git pull && docker compose up -d --build
```

Nieuwe databasemigraties worden bij het opstarten vanzelf uitgevoerd. Ruim af en toe oude images op:

```bash
docker image prune -f
```

## 8. Demo ernaast draaien

De demo is een tweede, losse installatie met een eigen map, poort en database. Gebruik **nooit** de database van de echte site voor de demo.

```bash
cp -r /mnt/cache/appdata/energiekondernemen /mnt/cache/appdata/energiekondernemen-demo
```

```bash
cd /mnt/cache/appdata/energiekondernemen-demo
```

Pas in `.env` van de demo aan:

| Variabele | Waarde |
|---|---|
| `DEMO_MODE` | `true` |
| `APP_URL` | het adres van de demo, bijvoorbeeld `https://demo.energiekondernemen.nl` |
| `APP_PORT` | een andere poort, bijvoorbeeld `3001` |
| `DB_DATA` | `/mnt/cache/appdata/energiekondernemen-demo/db` |
| `APP_ENCRYPTION_KEY`, `POSTGRES_PASSWORD` | nieuwe waarden (niet die van de echte site) |
| `ADMIN_EMAIL` | leeg laten |
| `SMTP_URL` | leeg laten; de demo verstuurt nooit mail |
| `ANTHROPIC_API_KEY` | leeg laten voor vooraf geschreven antwoorden van de digitale coach; met een sleutel gebruikt de demo echte AI en betaal je voor elk bericht van bezoekers |

Verwijder de map `db` als die is meegekopieerd, en start:

```bash
rm -rf db && docker compose up -d --build
```

Docker Compose gebruikt de mapnaam als projectnaam, dus de demo krijgt eigen containers. Maak in Nginx Proxy Manager of de tunnel een tweede host aan naar poort `3001`.

Wat de demo doet:

- Op `/inloggen` kies je ondernemer, coach of beheerder en ben je direct binnen.
- Sanne de Vries heeft alle stappen doorlopen, Mark Jansen is halverwege en Fatima El Amrani is net begonnen. Coach Eva Bakker begeleidt ze alle drie.
- Bij elke start en elke 24 uur (`DEMO_RESET_HOURS`) worden de demo-accounts teruggezet.
- Een balk bovenaan elke pagina meldt dat het een demo is, en zoekmachines worden geweerd.

`DEMO_MODE` wordt ook tijdens de build gebruikt. Wijzig je het, start dan altijd met `--build`.

## Problemen oplossen

| Probleem | Oplossing |
|---|---|
| `zet POSTGRES_PASSWORD in .env` | `.env` ontbreekt of het wachtwoord is leeg |
| App start niet, `APP_ENCRYPTION_KEY moet 32 bytes zijn` | Maak de sleutel opnieuw met `openssl rand -base64 32` en plak hem zonder spaties |
| Inloglink wijst naar `localhost` | `APP_URL` in `.env` aanpassen en `docker compose up -d` |
| Geen mail | `docker compose logs app` bekijken; zonder `SMTP_URL` staan mails alleen in het logboek |
| Digitale coach antwoordt in één keer | `proxy_buffering off;` in de proxy zetten |
| Poort al in gebruik | Kies een andere `APP_PORT` |
