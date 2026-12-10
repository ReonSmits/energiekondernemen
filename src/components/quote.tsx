export function Quote({ text, className = "" }: { text: string; className?: string }) {
  return (
    <figure className={`relative rounded-3xl bg-white p-8 shadow-sm ring-1 ring-line ${className}`}>
      <svg aria-hidden viewBox="0 0 32 24" className="h-6 w-8 fill-brand-200">
        <path d="M0 24V14C0 6 4 1.5 12 0l1.5 3.5C9 5 7 8 7 11h6v13H0Zm19 0V14c0-8 4-12.5 12-14l1.5 3.5C28 5 26 8 26 11h6v13H19Z" />
      </svg>
      <blockquote className="mt-4 text-lg leading-relaxed text-ink">{text}</blockquote>
      <figcaption className="mt-4 text-sm text-ink-soft">Ondernemer, na coaching</figcaption>
    </figure>
  );
}
