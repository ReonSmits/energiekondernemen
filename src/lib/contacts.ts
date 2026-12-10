import "server-only";

/**
 * E-mailadressen en telefoonnummers die op de website staan. Ze staan hier, en niet in site.ts,
 * zodat ze nooit in de HTML of de JavaScript van de site terechtkomen: een bezoeker ziet ze pas
 * na een klik en de botcontrole (zie ProtectedContact en src/lib/captcha.ts).
 */

export type ContactItem = { kind: "email" | "phone"; label: string; href: string };

const infoEmail = () => process.env.CONTACT_EMAIL || "info@energiekondernemen.nl";

const items: Record<string, () => ContactItem> = {
  email: () => ({ kind: "email", label: infoEmail(), href: `mailto:${infoEmail()}` }),
  telefoon: () => ({ kind: "phone", label: "06 - 295 066 57", href: "tel:+31629506657" }),
  // Kernteam, op slug.
  "team:norman-klarenbeek": () => ({ kind: "phone", label: "06 - 29 50 66 57", href: "tel:+31629506657" }),
};

export const getContact = (id: string): ContactItem | null => (Object.hasOwn(items, id) ? items[id]() : null);
export const teamHasPhone = (slug: string) => Object.hasOwn(items, `team:${slug}`);

/** Het adres waar het contactformulier naartoe gaat (de infobox). */
export const contactInbox = () => process.env.CONTACT_FORM_TO || infoEmail();
