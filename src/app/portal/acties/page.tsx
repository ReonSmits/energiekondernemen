import type { Metadata } from "next";
import Link from "next/link";
import { ActionList } from "@/components/action-list";
import { SubmitButton } from "@/components/forms";
import { inputClass } from "@/components/input-class";
import { Card, PageTitle } from "@/components/portal-ui";
import { requireUser } from "@/lib/auth";
import { getActions } from "@/lib/data";
import { addOwnAction } from "../actions";

export const metadata: Metadata = { title: "Mijn actieplan" };

export default async function ActiesPage() {
  const user = await requireUser();
  const actions = await getActions(user.id);
  const done = actions.filter((a) => a.status === "klaar").length;
  return (
    <>
      <PageTitle
        eyebrow="Resultaat"
        title="Mijn actieplan"
        intro={actions.length ? `${done} van ${actions.length} acties afgerond. Klik op het rondje om de status te wijzigen.` : "Zet acties uit je advies, je plan of je eigen ideeën op één plek."}
      />
      <Card className="mb-8">
        <form action={addOwnAction} className="flex flex-col gap-3 sm:flex-row">
          <input name="title" required placeholder="Nieuwe actie, bijv. 'Prijzen herzien voor 1 maart'" className={inputClass} />
          <input name="dueDate" type="date" className={`${inputClass} sm:w-48`} aria-label="Deadline" />
          <SubmitButton>Toevoegen</SubmitButton>
        </form>
      </Card>
      {actions.length ? (
        <ActionList actions={actions} />
      ) : (
        <p className="text-ink-soft">
          Nog geen acties. Bekijk je{" "}
          <Link href="/portal/rapport#acties" className="font-semibold text-brand-700">
            persoonlijke advies
          </Link>{" "}
          en neem de actiepunten over die bij je passen.
        </p>
      )}
    </>
  );
}
