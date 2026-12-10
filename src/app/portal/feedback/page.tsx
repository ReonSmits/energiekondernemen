import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { StyleBars } from "@/components/charts";
import { Card, Notice, PageTitle } from "@/components/portal-ui";
import { MIN_FEEDBACK } from "@/lib/advice";
import { requireStep } from "@/lib/auth";
import { getAssessment, getFeedbackScores } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { scoreScales, type Answers } from "@/lib/instruments/likert";
import { profielItems, type StyleKey } from "@/lib/instruments/profiel";
import { deleteFeedback, remindFeedback } from "../actions";
import { InviteForm } from "./invite-form";
import { nextReminder } from "@/lib/feedback-mail";

const datum = (d: Date) => d.toLocaleDateString("nl-NL", { day: "numeric", month: "long" });

export const metadata: Metadata = { title: "360° feedback" };

const relationLabel: Record<string, string> = {
  partner: "Partner",
  zakenpartner: "Zakenpartner",
  medewerker: "Medewerker",
  klant: "Klant",
  vriend: "Vriend of familie",
  anders: "Anders",
};

export default async function FeedbackPage() {
  const user = await requireStep("feedback");
  const [requests, fb, profiel] = await Promise.all([
    db.select().from(schema.feedbackRequests).where(eq(schema.feedbackRequests.userId, user.id)).orderBy(desc(schema.feedbackRequests.createdAt)),
    getFeedbackScores(user.id),
    getAssessment<{ answers: Answers }>(user.id, "profiel"),
  ]);
  const now = new Date();
  const self = profiel?.status === "afgerond" ? (scoreScales(profielItems, profiel.data.answers) as Record<StyleKey, number>) : null;

  return (
    <>
      <PageTitle
        eyebrow="Stap 4"
        title="360° feedback"
        intro="Nodig minimaal drie mensen uit je zakelijke of privénetwerk uit. Zij vullen de stellingen van je Ondernemersstijl over jou in. Zo ontstaat een spiegelbeeld van je ondernemerschap."
      />
      <Card>
        <h2 className="mb-5 text-lg font-bold">Iemand uitnodigen</h2>
        <InviteForm />
        <p className="mt-4 text-sm text-ink-soft">
          De uitgenodigde ontvangt een persoonlijke link per e-mail. Je ziet alleen het gemiddelde van minimaal {MIN_FEEDBACK}{" "}
          feedbackgevers, nooit individuele antwoorden. Na het invullen wordt het e-mailadres gewist.
        </p>
      </Card>

      <Card className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">Uitnodigingen</h2>
          {requests.length > 0 && (
            <p className="text-sm text-ink-soft">
              <strong className="text-ink">{requests.filter((r) => r.completedAt).length}</strong> van {requests.length} ingevuld
            </p>
          )}
        </div>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">Je hebt nog niemand uitgenodigd.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {requests.map((r) => {
              const expired = !r.completedAt && r.expiresAt < now;
              const next = expired ? null : nextReminder(r);
              return (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {r.name} <span className="font-normal text-ink-soft">· {relationLabel[r.relation] ?? r.relation}</span>
                    </p>
                    <p className="text-sm text-ink-soft">
                      {r.sentAt && <>Uitgenodigd op {datum(r.sentAt)}</>}
                      {r.completedAt ? (
                        <> · ingevuld op {datum(r.completedAt)}</>
                      ) : (
                        <>
                          {r.remindersSent > 0 && <> · {r.remindersSent === 1 ? "1 herinnering" : `${r.remindersSent} herinneringen`} verstuurd</>}
                          {next && <> · volgende herinnering op {datum(next)}</>}
                          {!expired && !next && r.remindersSent >= 2 && <> · geen herinneringen meer</>}
                          {!expired && <> · link geldig tot {datum(r.expiresAt)}</>}
                        </>
                      )}
                    </p>
                  </div>
                  {r.completedAt ? (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">✓ Ingevuld</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${expired ? "bg-red-50 text-red-800" : "bg-sun-300/40"}`}>
                        {expired ? "Verlopen" : "Nog niet ingevuld"}
                      </span>
                      {r.email ? (
                        <form action={remindFeedback.bind(null, r.id)}>
                          <button className="rounded-full border border-line px-3 py-1 text-xs font-semibold hover:bg-paper">
                            {expired ? "Opnieuw sturen" : "Nu herinneren"}
                          </button>
                        </form>
                      ) : (
                        <span className="text-xs text-ink-soft" title="Het e-mailadres is na het verlopen gewist. Nodig deze persoon opnieuw uit.">Opnieuw uitnodigen</span>
                      )}
                      <form action={deleteFeedback.bind(null, r.id)}>
                        <button className="rounded-full px-3 py-1 text-xs font-semibold text-ink-soft hover:text-red-700">Intrekken</button>
                      </form>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-4 text-sm text-ink-soft">
          Wie nog niet heeft ingevuld, krijgt automatisch een herinnering na een week en na twee weken. Je ziet wel wie heeft ingevuld,
          maar nooit wat iemand heeft geantwoord.
        </p>
      </Card>

      <Card className="mt-6">
        <h2 className="text-lg font-bold">Uitkomst</h2>
        {fb.scores && self ? (
          <div className="mt-5">
            <StyleBars self={self} others={fb.scores} />
            <p className="mt-5 text-sm text-ink-soft">Gebaseerd op {fb.respondents} feedbackgevers.</p>
          </div>
        ) : (
          <div className="mt-3">
            <Notice tone="warn">
              {fb.respondents} van minimaal {MIN_FEEDBACK} reacties binnen.
              {!self && " Vul ook zelf je Ondernemersstijl in om de vergelijking te kunnen maken."}
            </Notice>
          </div>
        )}
      </Card>
    </>
  );
}
