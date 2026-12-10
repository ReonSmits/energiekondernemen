import { deleteAction, setActionStatus } from "@/app/portal/actions";

type Action = {
  id: string;
  title: string;
  description: string | null;
  status: "open" | "bezig" | "klaar";
  source: string;
  dueDate: string | null;
};

const sourceLabel: Record<string, string> = { advies: "Advies", coach: "Coach", zelf: "Zelf", plan: "Plan" };
const next = { open: "bezig", bezig: "klaar", klaar: "open" } as const;
const statusLabel = { open: "Te doen", bezig: "Bezig", klaar: "Klaar" };

export function ActionList({ actions, editable = true }: { actions: Action[]; editable?: boolean }) {
  const groups = (["bezig", "open", "klaar"] as const).map((s) => ({ s, items: actions.filter((a) => a.status === s) }));
  return (
    <div className="space-y-8">
      {groups.map(({ s, items }) =>
        items.length ? (
          <section key={s}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-soft">
              {statusLabel[s]} ({items.length})
            </h2>
            <ul className="space-y-3">
              {items.map((a) => (
                <li key={a.id} className={`rounded-2xl border border-line bg-white p-5 ${a.status === "klaar" ? "opacity-70" : ""}`}>
                  <div className="flex items-start gap-4">
                    {editable ? (
                      <form action={setActionStatus.bind(null, a.id, next[a.status])}>
                        <button
                          title={`Zet op ${statusLabel[next[a.status]].toLowerCase()}`}
                          className={`mt-0.5 grid size-6 place-items-center rounded-full border-2 text-xs font-bold ${
                            a.status === "klaar"
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : a.status === "bezig"
                                ? "border-sun-500 bg-sun-300/50"
                                : "border-line hover:border-brand-400"
                          }`}
                        >
                          {a.status === "klaar" ? "✓" : a.status === "bezig" ? "…" : ""}
                        </button>
                      </form>
                    ) : (
                      <span className="mt-1 text-xs font-semibold">{statusLabel[a.status]}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`font-semibold ${a.status === "klaar" ? "line-through" : ""}`}>{a.title}</p>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-ink-soft">
                        <span className="rounded-full bg-paper px-2 py-0.5">{sourceLabel[a.source] ?? a.source}</span>
                        {a.dueDate && <span>Deadline: {new Date(a.dueDate).toLocaleDateString("nl-NL")}</span>}
                      </div>
                      {a.description && (
                        <details className="mt-2 text-sm">
                          <summary className="cursor-pointer text-brand-700">Toelichting</summary>
                          <p className="mt-2 whitespace-pre-line text-ink-soft">{a.description}</p>
                        </details>
                      )}
                    </div>
                    {editable && (
                      <form action={deleteAction.bind(null, a.id)}>
                        <button className="text-xs text-ink-soft hover:text-red-700" title="Verwijderen">
                          Verwijderen
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </div>
  );
}
