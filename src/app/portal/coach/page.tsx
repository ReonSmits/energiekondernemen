import { eq } from "drizzle-orm";
import { getContact } from "@/lib/contacts";
import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getNotes } from "@/lib/data";
import { getCoachAdvice, hasCoachAdvies } from "@/lib/coach-advice";
import { db, schema } from "@/lib/db";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Mijn coach" };

export default async function CoachPage() {
  const user = await requireUser();
  const coach = user.coachId ? (await db.select().from(schema.users).where(eq(schema.users.id, user.coachId)))[0] : null;
  const [notes, saved] = await Promise.all([getNotes(user.id), getCoachAdvice(user.id)]);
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
      {saved && hasCoachAdvies(saved.advies) && (
        <Card className="mt-6">
          <p className="text-sm font-semibold text-brand-600">Advies van {saved.author}</p>
          {saved.advies.boodschap && <p className="mt-2 whitespace-pre-line text-lg">{saved.advies.boodschap}</p>}
          {saved.advies.kracht && (
            <div className="mt-5 rounded-2xl bg-paper p-5">
              <p className="text-sm font-semibold">Wat ik in je zie</p>
              <p className="mt-1 whitespace-pre-line">{saved.advies.kracht}</p>
            </div>
          )}
          {saved.advies.adviezen.length > 0 && (
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              {saved.advies.adviezen.map((a, i) => (
                <li key={i} className="rounded-2xl border border-line p-5">
                  <p className="text-xs font-semibold text-ink-soft">Advies {i + 1}</p>
                  <p className="mt-1 font-bold">{a.titel}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{a.tekst}</p>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-sm text-ink-soft">Dit advies staat ook op je profielpagina.</p>
        </Card>
      )}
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
