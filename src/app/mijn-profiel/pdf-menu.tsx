/** Keuzemenu voor de PDF: wat komt erin? Werkt zonder JavaScript (gewoon formulier). */
export function PdfMenu({ ondernemer }: { ondernemer?: string }) {
  return (
    <details className="relative">
      <summary className="cursor-pointer list-none rounded-full bg-paper px-3 py-1.5 font-semibold ring-1 ring-line hover:bg-brand-50">PDF</summary>
      <form
        action="/mijn-profiel/pdf"
        method="get"
        className="absolute right-0 top-10 z-50 w-72 space-y-3 rounded-2xl bg-white p-4 text-ink shadow-xl ring-1 ring-line"
      >
        {ondernemer && <input type="hidden" name="ondernemer" value={ondernemer} />}
        <p className="font-semibold">Profiel downloaden als PDF</p>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" name="welzijn" value="1" defaultChecked className="mt-0.5 accent-brand-600" />
          <span>Met hoe het gaat (QuickScan, levenswiel en advies)</span>
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" name="prive" value="1" className="mt-0.5 accent-brand-600" />
          <span>Met het privédeel van het drieluik</span>
        </label>
        <button className="w-full rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Download PDF</button>
        <p className="text-xs text-ink-soft">Het maken duurt een paar seconden.</p>
      </form>
    </details>
  );
}
