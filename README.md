# Energiek Ondernemen

Website (en straks webapp) voor [energiekondernemen.nl](https://energiekondernemen.nl).

Gebouwd met Next.js (App Router), TypeScript en Tailwind CSS.

## Starten

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # productiebuild
```

## Structuur

- `src/lib/site.ts`: alle teksten, diensten, FAQ en contactgegevens op één plek
- `src/app/`: pagina's (home, diensten, werkwijze, over ons, contact, `/app`)
- `src/components/`: header, footer, UI-bouwstenen, logo en iconen
- `/app`: plek voor de toekomstige klantomgeving (webapp)

## Nog te doen voor livegang

- Teksten in `src/lib/site.ts` en `src/app/over-ons` controleren (dit zijn concepten)
- Echte contactgegevens invullen (telefoon, adres, KvK) en het e-mailadres controleren
- Logo en huisstijlkleuren afstemmen (kleuren staan in `src/app/globals.css`)
- Eventueel een contactformulier met verzending (bijv. via een mailservice)
