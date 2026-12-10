import { eq } from "drizzle-orm";
import { getContact } from "@/lib/contacts";
import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getNotes } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Mijn coach" };

export default async function CoachPage() {
  const user = await requireUser();
  const coach = user.coachId ? (await db.select().from(schema.users).where(eq(schema.users.id, user.coachId)))[0] : null;
  const notes = await getNotes(user.id);
  return (
    <>
      <PageTitle eyebrow="Resultaat" title="Mijn coach" />
      <Card>
        {coach ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xl font-bold">{coach.name}</p>
              <p className="text-ink-soft">Jouw ondernemerscoach</p>
            </div>
            <a href={`mailto:${coach.email}`} className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">
              Mail {coach.name.split(" ")[0]}
            </a>
          </div>
        ) : (
          <p className="text-ink-soft">
            Er is nog geen coach aan je gekoppeld. Neem contact op via {getContact("telefoon")?.label} of {getContact("email")?.label}.
          </p>
        )}
      </Card>
      <h2 className="mb-4 mt-10 text-xl font-bold">Berichten en notities van je coach</h2>
      {notes.length ? (
        <ul className="space-y-4">
          {notes.map((n) => (
            <li key={n.id} className="rounded-2xl border border-line bg-white p-5">
              <p className="text-xs text-ink-soft">
                {n.author} · {n.createdAt.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}
              </p>
              <p className="mt-2 whitespace-pre-line">{n.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft">Nog geen berichten.</p>
      )}
    </>
  );
}
