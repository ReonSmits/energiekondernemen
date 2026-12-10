# Energiek Ondernemen

Website en persoonlijke omgeving (portal) voor [energiekondernemen.nl](https://energiekondernemen.nl).

- **Website:** thema's, instrumenten, werkwijze en resultaten, contact, privacyverklaring
- **Portal voor ondernemers:** intake, Ondernemersstijl, QuickScan, kernwaarden en kompas, 360° feedback via e-mail, Persoonlijk Ondernemers Plan, persoonlijk profiel met advies en actiepunten, actieplan, berichten van de coach
- **Coachomgeving:** overzicht van ondernemers, profiel en advies inzien, berichten en acties toevoegen
- **Beheer:** gebruikers uitnodigen, rollen toekennen, ondernemers aan een coach koppelen

Techniek: Next.js 16 (App Router), TypeScript, Tailwind CSS 4, PostgreSQL met Drizzle ORM, SMTP via Nodemailer.

## Installeren met Docker Compose

```bash
cp .env.example .env
```

Vul in `.env` minimaal in:
- `APP_URL`: de publieke URL, bijv. `https://energiekondernemen.nl`
- `POSTGRES_PASSWORD`
- `APP_ENCRYPTION_KEY`: genereer met `openssl rand -base64 32` en **bewaar deze veilig**; zonder deze sleutel zijn de gegevens niet meer te lezen
- `SMTP_URL` en `MAIL_FROM`
- `ADMIN_EMAIL` en `ADMIN_NAME`: de eerste beheerder

```bash
docker compose up -d --build
```

Bij het opstarten worden de databasemigraties automatisch uitgevoerd en wordt de beheerder aangemaakt. Log daarna in via `/inloggen` met het beheerdersadres; je ontvangt een inloglink per e-mail.

Zet er een reverse proxy met HTTPS voor (bijv. Caddy, Traefik of nginx). De app luistert op `APP_PORT` (standaard 3000).

**Testen met nepmail:** zet `SMTP_URL=smtp://mailpit:1025` en start met `docker compose --profile dev up -d --build`. Alle mails zijn dan te zien op http://localhost:8025.

**Back-ups:** maak regelmatig een dump van de database (`docker compose exec db pg_dump -U eo eo > backup.sql`) en bewaar `APP_ENCRYPTION_KEY` apart en veilig.

## Lokaal ontwikkelen

Vereist: Node 22 en een PostgreSQL-database.

```bash
npm install
cp .env.example .env.local   # vul DATABASE_URL en APP_ENCRYPTION_KEY in
npm run dev                  # http://localhost:3000
```

Zonder `SMTP_URL` verschijnen mails (met inloglinks) in de serverlog.

Na een wijziging in `src/lib/db/schema.ts` maak je een nieuwe migratie met `npx drizzle-kit generate`.

## Structuur

| Pad | Inhoud |
|---|---|
| `src/app/(site)` | Publieke website en inlog-/aanmeldpagina's |
| `src/app/portal` | Persoonlijke omgeving van de ondernemer |
| `src/app/coach` | Coachomgeving en beheer |
| `src/app/feedback/[token]` | Vragenlijst voor 360° feedbackgevers (zonder account) |
| `src/lib/instruments` | Vragenlijsten, kernwaarden, intake en plan |
| `src/lib/advice.ts` | Adviesmotor: van uitkomsten naar advies en actiepunten |
| `src/lib/site.ts` | Teksten van de website |
| `docs/instrumenten.md` | Onderbouwing, bronnen en validatieplan |

## Privacy en beveiliging (AVG)

- Antwoorden, teksten, notities en e-mailadressen van feedbackgevers worden versleuteld opgeslagen (AES-256-GCM).
- Inloggen gaat zonder wachtwoord, via een eenmalige link per e-mail (30 minuten geldig). Sessies zijn httpOnly-cookies; tokens worden alleen gehasht opgeslagen.
- Rollen: ondernemer, coach, beheerder. Een coach ziet alleen de eigen ondernemers. Elke inzage en wijziging door een coach wordt vastgelegd in `audit_log`.
- Gezondheidsgegevens (arbeidsongeschiktheid) worden alleen opgeslagen na uitdrukkelijke toestemming.
- 360° feedback: alleen een gemiddelde van minimaal 3 respondenten is zichtbaar, en het e-mailadres van de respondent wordt na het invullen gewist.
- Ondernemers kunnen hun gegevens downloaden (JSON) en hun account met alle gegevens verwijderen.
- Lettertypes worden zelf gehost; er worden geen gegevens naar derden gestuurd.
- Met `ALLOW_SIGNUP=false` kan alleen op uitnodiging een account worden aangemaakt.

Nog te regelen door de organisatie: de privacyverklaring laten toetsen, verwerkersovereenkomsten met de hosting- en mailprovider (EU), een bewaartermijnbeleid en een register van verwerkingen.

## Nog te doen

- Officieel logo (SVG) in `src/components/logo.tsx` (nu een benadering)
- Pagina Kernteam
- Pilot en validatie van de instrumenten (zie `docs/instrumenten.md`)
- Automatische opschoning na de bewaartermijn
