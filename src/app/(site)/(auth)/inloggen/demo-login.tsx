import { SubmitButton } from "@/components/forms";
import { demoAccounts, demoRoles } from "@/lib/demo";
import { demoLogin } from "../actions";

/** Demosite: elk demo-account met één klik. */
export function DemoLogin() {
  return (
    <div className="mt-8 space-y-3">
      {demoRoles().map((role) => {
        const a = demoAccounts[role];
        return (
          <form key={role} action={demoLogin} className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-4">
            <input type="hidden" name="role" value={role} />
            <div>
              <p className="font-semibold">{a.label}</p>
              <p className="text-sm text-ink-soft">{a.wie}</p>
            </div>
            <SubmitButton>Bekijk</SubmitButton>
          </form>
        );
      })}
      <p className="pt-2 text-sm text-ink-soft">
        Alle personen en gegevens zijn verzonnen. Wat je wijzigt, wordt elke nacht en bij een herstart teruggezet. Er worden geen e-mails verstuurd.
      </p>
    </div>
  );
}

/** Normale site met DEMO_CODE: inloggen als demo-account met de toegangscode. */
export function DemoCodeLogin({ wrongCode }: { wrongCode: boolean }) {
  return (
    <details open={wrongCode} className="mt-10 rounded-2xl border border-ink/10 bg-white p-5">
      <summary className="cursor-pointer font-semibold">Demo bekijken met een toegangscode</summary>
      <form action={demoLogin} className="mt-4 space-y-4">
        <p className="text-sm text-ink-soft">
          Log in als een verzonnen ondernemer of coach, zonder e-mail. De demo-accounts staan los van echte accounts en worden elke nacht
          teruggezet. Ze versturen geen e-mail.
        </p>
        <label className="block">
          <span className="text-sm font-medium">Toegangscode</span>
          <input
            name="code"
            type="password"
            required
            autoComplete="off"
            className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-4 py-3 outline-none focus:border-brand-600"
          />
        </label>
        {wrongCode && <p className="rounded-xl bg-sun-300/30 px-4 py-3 text-sm">Deze code klopt niet.</p>}
        <div className="flex flex-wrap gap-3">
          {demoRoles().map((role) => (
            <SubmitButton key={role} name="role" value={role} title={demoAccounts[role].wie}>
              Als {demoAccounts[role].label.toLowerCase()}
            </SubmitButton>
          ))}
        </div>
        <ul className="text-sm text-ink-soft">
          {demoRoles().map((role) => (
            <li key={role}>
              {demoAccounts[role].label}: {demoAccounts[role].wie}
            </li>
          ))}
        </ul>
      </form>
    </details>
  );
}
