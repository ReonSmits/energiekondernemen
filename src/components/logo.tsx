export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-brand-600" />
      <path d="M18.5 5 9 18h6l-1.5 9L23 14h-6l1.5-9Z" className="fill-volt-400" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-display text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Energiek<span className={light ? "text-volt-300" : "text-brand-600"}>Ondernemen</span>
      </span>
    </span>
  );
}
