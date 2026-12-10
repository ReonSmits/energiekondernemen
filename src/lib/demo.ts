// Demomodus (DEMO_MODE=true): vaste demo-accounts met fictieve gegevens, inloggen met één klik,
// geen uitgaande e-mail en (zonder API-sleutel) een digitale coach met vooraf geschreven antwoorden.

export const isDemo = () => process.env.DEMO_MODE === "true";

/** Alle demo-accounts hebben een e-mailadres op dit domein. Bij het herstellen worden ze opnieuw aangemaakt. */
export const DEMO_DOMAIN = "demo.energiekondernemen.nl";

export const demoAccounts = {
  ondernemer: { email: `sanne@${DEMO_DOMAIN}`, label: "Ondernemer", wie: "Sanne de Vries, alle stappen doorlopen" },
  coach: { email: `eva@${DEMO_DOMAIN}`, label: "Coach", wie: "Eva Bakker, coach van drie ondernemers" },
  beheer: { email: `beheer@${DEMO_DOMAIN}`, label: "Beheerder", wie: "Ziet alle accounts en de instellingen" },
} as const;

export type DemoRole = keyof typeof demoAccounts;
