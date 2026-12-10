"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { aiEnabled, aiLive } from "@/lib/ai/client";
import { isVeld, modi, schrijfMee, schrijfMeeDemo, velden, type Modus, type VeldKey } from "@/lib/ai/schrijfhulp";
import { canAccessClient, requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";

const Vraag = z.object({
  veld: z.string().refine(isVeld),
  modus: z.enum(Object.keys(modi) as [Modus, ...Modus[]]),
  invoer: z.string().max(1500),
  huidig: z.string().max(6000),
  onderwerp: z.string().max(1500),
  ondernemerId: z.string().uuid().optional(),
});

/** Eenvoudige rem: hooguit 60 schrijfvragen per gebruiker per uur. */
const gebruik = new Map<string, number[]>();
function binnenLimiet(userId: string) {
  const nu = Date.now();
  const recent = (gebruik.get(userId) ?? []).filter((t) => nu - t < 3_600_000);
  if (recent.length >= 60) return false;
  gebruik.set(userId, [...recent, nu]);
  return true;
}

export type SchrijfAntwoord = { tekst?: string; fout?: string };

/** Schrijfhulp voor een veld. De ondernemer gebruikt haar of zijn eigen profiel; de coach dat van de ondernemer, als die de digitale coach heeft aangezet. */
export async function schrijfhulp(input: z.input<typeof Vraag>): Promise<SchrijfAntwoord> {
  const user = await requireUser();
  const parsed = Vraag.safeParse(input);
  if (!parsed.success) return { fout: "Er ging iets mis met de vraag." };
  const { ondernemerId, ...rest } = parsed.data;
  const vraag = { ...rest, veld: rest.veld as VeldKey };
  const wie = velden[vraag.veld].wie;

  let subject: { id: string; name: string; email: string; aiConsentAt: Date | null } = user;
  if (wie === "coach") {
    if (user.role === "ondernemer" || !ondernemerId || !(await canAccessClient(user, ondernemerId))) return { fout: "Geen toegang." };
    const [client] = await db.select().from(schema.users).where(eq(schema.users.id, ondernemerId));
    if (!client) return { fout: "Geen toegang." };
    subject = client;
    if (!aiEnabled(user)) return { fout: "De schrijfhulp staat uit." };
  } else {
    if (!aiEnabled(user) || !user.aiConsentAt) return { fout: "Zet eerst de digitale coach aan om de schrijfhulp te gebruiken." };
  }
  if (!vraag.invoer.trim() && !vraag.huidig.trim() && vraag.modus === "nieuw" && wie === "coach" && !subject.aiConsentAt)
    return { fout: "Geef eerst een paar steekwoorden: het profiel van deze ondernemer wordt niet gedeeld." };
  if (vraag.modus !== "nieuw" && !vraag.huidig.trim()) return { fout: "Er staat nog geen tekst om te verbeteren." };
  if (!binnenLimiet(user.id)) return { fout: "Je hebt de schrijfhulp het afgelopen uur vaak gebruikt. Probeer het straks opnieuw." };

  try {
    if (!aiLive()) return { tekst: schrijfMeeDemo(vraag) };
    // Het profiel gaat alleen mee als de ondernemer toestemming heeft gegeven voor de digitale coach.
    const tekst = await schrijfMee(subject, vraag, !!subject.aiConsentAt);
    return tekst ? { tekst } : { fout: "Hier kan de schrijfhulp je niet mee helpen. Probeer het in andere woorden." };
  } catch (err) {
    console.error("[schrijfhulp]", err);
    return { fout: "De schrijfhulp is even niet bereikbaar. Probeer het later opnieuw." };
  }
}
