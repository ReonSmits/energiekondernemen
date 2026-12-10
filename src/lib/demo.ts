// Demo-accounts met fictieve gegevens, op twee manieren:
// - DEMO_MODE=true: een aparte demosite. Iedereen logt met één klik in, er gaat nooit mail de deur uit.
// - DEMO_CODE=<code> op de normale site: de demo-accounts staan naast de echte accounts en alleen wie de code kent,
//   kan als demo-ondernemer of demo-coach inloggen. Het demo-beheeraccount bestaat dan niet, want beheer ziet alle accounts.

export const isDemo = () => process.env.DEMO_MODE === "true";

/** Alle demo-accounts hebben een e-mailadres op dit domein. Bij het herstellen worden ze opnieuw aangemaakt. */
export const DEMO_DOMAIN = "demo.energiekondernemen.nl";

export const demoAccounts = {
  ondernemer: { email: `sanne@${DEMO_DOMAIN}`, label: "Ondernemer", wie: "Sanne de Vries, alle stappen doorlopen" },
  coach: { email: `eva@${DEMO_DOMAIN}`, label: "Coach", wie: "Eva Bakker, coach van drie ondernemers" },
  beheer: { email: `beheer@${DEMO_DOMAIN}`, label: "Beheerder", wie: "Ziet alle accounts en de instellingen" },
} as const;

export type DemoRole = keyof typeof demoAccounts;

const MIN_CODE = 8;

/** De toegangscode voor demo-accounts op de normale site, of "" als die uit staat (of te kort is). */
export function demoCode() {
  if (isDemo()) return "";
  const code = process.env.DEMO_CODE?.trim() ?? "";
  return code.length >= MIN_CODE ? code : "";
}

/** Zijn er demo-accounts in deze installatie? */
export const demoAccountsOn = () => isDemo() || demoCode() !== "";

/** Welke demo-accounts mogen inloggen. */
export const demoRoles = (): DemoRole[] => (isDemo() ? ["ondernemer", "coach", "beheer"] : ["ondernemer", "coach"]);

export const isDemoUser = (user: { email: string } | null | undefined) => !!user && user.email.endsWith(`@${DEMO_DOMAIN}`);
