"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Deellink" className="w-full rounded-xl border border-line bg-paper px-4 py-3 font-mono text-sm" />
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="shrink-0 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
      >
        {copied ? "Gekopieerd" : "Kopieer link"}
      </button>
    </div>
  );
}
