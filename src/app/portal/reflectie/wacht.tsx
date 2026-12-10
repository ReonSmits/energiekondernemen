"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Ververst de pagina tot de terugkoppeling van de digitale coach klaar is (hooguit twee minuten). */
export function WachtOpAnalyse({ naam }: { naam: string }) {
  const router = useRouter();
  const [rondes, setRondes] = useState(0);
  useEffect(() => {
    if (rondes >= 40) return;
    const t = setTimeout(() => {
      router.refresh();
      setRondes((n) => n + 1);
    }, 3000);
    return () => clearTimeout(t);
  }, [rondes, router]);
  return (
    <div className="flex items-center gap-3 text-sm text-ink-soft" role="status" aria-live="polite">
      {rondes < 40 ? (
        <>
          <span className="size-3 animate-ping rounded-full bg-brand-500" aria-hidden />
          {naam} leest je reflectie en schrijft een terugkoppeling. Dat duurt meestal minder dan een halve minuut.
        </>
      ) : (
        <>De terugkoppeling duurt langer dan normaal. Kom straks nog eens terug.</>
      )}
    </div>
  );
}
