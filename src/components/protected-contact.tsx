"use client";

import { useRef, useState, useTransition } from "react";
import { getChallenge, revealContact } from "@/lib/contact-actions";
import type { ContactItem } from "@/lib/contacts";
import { solvePow } from "@/lib/pow";

/**
 * Een e-mailadres of telefoonnummer dat pas na een klik verschijnt. De browser lost eerst een kleine
 * rekenopgave op (ALTCHA); pas daarna geeft de server het adres. Bots die de pagina lezen, vinden niets.
 */
export function ProtectedContact({
  id,
  kind,
  label,
  prefix = "",
  className = "",
}: {
  id: string;
  kind: "email" | "phone";
  /** Tekst op de knop. */
  label?: string;
  /** Tekst voor het adres als het zichtbaar is, bijvoorbeeld ‘Bel ’. */
  prefix?: string;
  className?: string;
}) {
  const [item, setItem] = useState<ContactItem | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const link = useRef<HTMLAnchorElement>(null);

  if (item) {
    return (
      <a ref={link} href={item.href} className={className}>
        {prefix}
        {item.label}
      </a>
    );
  }

  const reveal = () =>
    start(async () => {
      setFailed(false);
      try {
        const solution = await solvePow(await getChallenge("reveal"));
        const found = solution ? await revealContact(id, solution) : null;
        if (!found) return setFailed(true);
        setItem(found);
        requestAnimationFrame(() => link.current?.focus());
      } catch {
        setFailed(true);
      }
    });

  const text = label ?? (kind === "email" ? "Toon e-mailadres" : "Toon telefoonnummer");
  return (
    <button type="button" onClick={reveal} disabled={pending} className={`${className} cursor-pointer disabled:cursor-wait`} aria-live="polite">
      {pending ? "Even controleren…" : failed ? "Niet gelukt, probeer opnieuw" : text}
    </button>
  );
}
