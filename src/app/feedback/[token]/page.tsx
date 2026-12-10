import { and, eq, gt, isNotNull, isNull } from "drizzle-orm";
import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { Questionnaire } from "@/components/questionnaire";
import { sha256 } from "@/lib/crypto";
import { db, schema } from "@/lib/db";
import { interleave } from "@/lib/instruments/likert";
import { profielItems } from "@/lib/instruments/profiel";
import { openAnswersSince } from "@/lib/feedback-mail";
import { submitFeedback } from "./actions";
import { OpenQuestions } from "./open-questions";

export const metadata: Metadata = { title: "Feedback geven", robots: { index: false } };

export default async function FeedbackRespondPage({ params, searchParams }: PageProps<"/feedback/[token]">) {
  const { token } = await params;
  const sp = await searchParams;
  const [row] = await db
    .select({ req: schema.feedbackRequests, subject: schema.users.name })
    .from(schema.feedbackRequests)
    .innerJoin(schema.users, eq(schema.feedbackRequests.userId, schema.users.id))
    .where(
      and(
        eq(schema.feedbackRequests.tokenHash, sha256(token)),
        isNull(schema.feedbackRequests.completedAt),
        gt(schema.feedbackRequests.expiresAt, new Date()),
      ),
    );

  // Net ingevuld: dan mogen de open vragen nog.
  const [justDone] = sp.klaar
    ? await db
        .select({ subject: schema.users.name })
        .from(schema.feedbackRequests)
        .innerJoin(schema.users, eq(schema.feedbackRequests.userId, schema.users.id))
        .where(
          and(
            eq(schema.feedbackRequests.tokenHash, sha256(token)),
            isNotNull(schema.feedbackRequests.completedAt),
            isNull(schema.feedbackRequests.openAnswers),
            gt(schema.feedbackRequests.completedAt, openAnswersSince()),
          ),
        )
    : [];

  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center px-5 py-4">
          <Logo />
        </div>
      </header>
      <main id="inhoud" className="mx-auto max-w-3xl px-5 py-10">
        {sp.klaar ? (
          <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-line">
            <h1 className="text-3xl font-bold">Dank je wel!</h1>
            <p className="mt-3 text-lg text-ink-soft">Je feedback is anoniem opgeslagen. Je kunt dit venster sluiten.</p>
            {justDone && <OpenQuestions token={token} subject={justDone.subject} />}
          </div>
        ) : !row ? (
          <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-line">
            <h1 className="text-3xl font-bold">Deze link werkt niet meer</h1>
            <p className="mt-3 text-ink-soft">De link is verlopen, ingetrokken of al gebruikt.</p>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold sm:text-4xl">Hoe zie jij {row.subject} als ondernemer?</h1>
            <div className="mt-4 space-y-2 text-lg text-ink-soft">
              <p>
                Beste {row.req.name}, je krijgt 32 korte stellingen over {row.subject}. Geef aan in hoeverre je het ermee eens bent.
                Ga uit van wat je zelf hebt gezien en meegemaakt.
              </p>
              <p className="text-base">
                Je antwoorden zijn anoniem: {row.subject} ziet alleen een gemiddelde van minimaal drie mensen. Je e-mailadres wordt
                na het invullen gewist.
              </p>
            </div>
            <div className="mt-8">
              <Questionnaire
                items={interleave(profielItems)}
                initial={{}}
                variant="other"
                onSave={submitFeedback.bind(null, token)}
                doneHref={`/feedback/${token}?klaar=1`}
                finishLabel="Feedback versturen"
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
