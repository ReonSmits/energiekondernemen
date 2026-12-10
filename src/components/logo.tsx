// Benadering van het Energiek Ondernemen-beeldmerk (oranje-rode ring).
// TODO: vervang door het officiële logobestand (SVG).
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="eo-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf3c" />
          <stop offset="0.5" stopColor="#ee7203" />
          <stop offset="1" stopColor="#bd3418" />
        </linearGradient>
      </defs>
      <path
        d="M20 3a17 17 0 1 0 17 17A17 17 0 0 0 20 3Zm1.5 9.5c5 0 8.5 3.2 8.5 7.5s-3.8 8-9.5 8c-4.6 0-8-2.7-8-6.3 0-5 4-9.2 9-9.2Z"
        fill="url(#eo-ring)"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold text-sun-500">Energiek</span>
        <span className={`text-[17px] font-medium ${light ? "text-white" : "text-brand-700"}`}>ondernemen</span>
      </span>
    </span>
  );
}
