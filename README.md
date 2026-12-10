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

- `src/lib/site.ts`: alle teksten (thema's, instrumenten, werkwijze, resultaten, contact) op één plek
- `src/app/`: pagina's (home, thema's, instrumenten, werkwijze en resultaten, contact)
- `src/components/`: header, footer, UI-bouwstenen, logo en iconen

## Nog te doen

- Officieel logo (SVG) plaatsen in `src/components/logo.tsx` (nu een benadering)
- Pagina Kernteam, zodra teksten en foto's beschikbaar zijn
- Portal met scans en apps (zie plan)
