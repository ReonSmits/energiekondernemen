import { SubmitButton } from "@/components/forms";
import { demoAccounts, type DemoRole } from "@/lib/demo";
import { demoLogin } from "../actions";

export function DemoLogin() {
  return (
    <div className="mt-8 space-y-3">
      {(Object.entries(demoAccounts) as [DemoRole, (typeof demoAccounts)[DemoRole]][]).map(([role, a]) => (
        <form key={role} action={demoLogin} className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-4">
          <input type="hidden" name="role" value={role} />
          <div>
            <p className="font-semibold">{a.label}</p>
            <p className="text-sm text-ink-soft">{a.wie}</p>
          </div>
          <SubmitButton>Bekijk</SubmitButton>
        </form>
      ))}
      <p className="pt-2 text-sm text-ink-soft">
        Alle personen en gegevens zijn verzonnen. Wat je wijzigt, wordt elke nacht en bij een herstart teruggezet. Er worden geen e-mails verstuurd.
      </p>
    </div>
  );
}
