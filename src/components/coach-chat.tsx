"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatItem } from "@/lib/ai/chat";

type Msg = Omit<ChatItem, "id"> & { id: string; pending?: boolean; error?: string };

const starters = [
  "Waar kan ik deze week het beste mee beginnen?",
  "Help me mijn belangrijkste doel kleiner te maken.",
  "Wat zegt mijn profiel over mijn valkuilen?",
  "Ik heb weinig energie. Hoe pak ik dat aan?",
];

/** Eenvoudige opmaak: alinea's, opsommingstekens en **vet**. Geen HTML uit het model. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((para, i) => {
        const lines = para.split("\n");
        const isList = lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l));
        const fmt = (s: string) =>
          s.split(/(\*\*[^*]+\*\*)/g).map((part, j) => (part.startsWith("**") && part.endsWith("**") ? <strong key={j}>{part.slice(2, -2)}</strong> : part));
        return isList ? (
          <ul key={i} className="my-2 list-disc space-y-1 pl-5">
            {lines.map((l, j) => (
              <li key={j}>{fmt(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ""))}</li>
            ))}
          </ul>
        ) : (
          <p key={i} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {fmt(l)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

export function CoachChat({ name, initial, firstName }: { name: string; initial: ChatItem[]; firstName: string }) {
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setInput("");
    const replyId = `r${Date.now()}`;
    setMessages((m) => [...m, { id: `u${Date.now()}`, role: "user", text: message, actions: [] }, { id: replyId, role: "assistant", text: "", actions: [], pending: true }]);
    const update = (fn: (m: Msg) => Msg) => setMessages((all) => all.map((m) => (m.id === replyId ? fn(m) : m)));
    try {
      const res = await fetch("/api/digitale-coach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line) continue;
          const e = JSON.parse(line);
          if (e.t === "text") update((m) => ({ ...m, text: m.text + e.d }));
          if (e.t === "action") update((m) => ({ ...m, actions: [...m.actions, e.title] }));
          if (e.t === "error") update((m) => ({ ...m, error: e.m }));
        }
      }
    } catch {
      update((m) => ({ ...m, error: "Geen verbinding met de digitale coach. Probeer het opnieuw." }));
    } finally {
      update((m) => ({ ...m, pending: false }));
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[60vh] flex-col rounded-3xl border border-line bg-white">
      <div className="flex-1 space-y-4 p-4 sm:p-6" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <p className="font-display text-xl font-bold">Hoi {firstName}, waar wil je het over hebben?</p>
            <p className="mt-2 text-ink-soft">{name} kent je profiel en denkt met je mee. Kies een vraag of typ je eigen vraag.</p>
            <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
              {starters.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium hover:border-brand-400">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-md bg-ink px-4 py-3 text-white">{m.text}</div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white" aria-hidden>
                AI
              </span>
              <div className="max-w-[85%] rounded-3xl rounded-tl-md bg-paper px-4 py-3">
                {m.text ? <Rich text={m.text} /> : m.pending && <span className="inline-flex gap-1 py-2" aria-label="Aan het typen"><Dot /><Dot d="150ms" /><Dot d="300ms" /></span>}
                {m.actions.map((a) => (
                  <p key={a} className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                    ✓ Toegevoegd aan je actieplan: <strong>{a}</strong>
                  </p>
                ))}
                {m.error && <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{m.error}</p>}
              </div>
            </div>
          ),
        )}
        <div ref={end} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-line p-3 sm:p-4"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          maxLength={4000}
          placeholder={`Stel je vraag aan ${name}…`}
          aria-label="Je bericht"
          className="min-h-12 flex-1 resize-none rounded-2xl border border-line bg-paper px-4 py-3 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
        <button disabled={busy || !input.trim()} className="rounded-full bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
          Verstuur
        </button>
      </form>
    </div>
  );
}

const Dot = ({ d = "0ms" }: { d?: string }) => <span className="size-2 animate-bounce rounded-full bg-ink-soft" style={{ animationDelay: d }} />;
