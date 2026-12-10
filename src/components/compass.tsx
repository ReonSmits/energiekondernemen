/** Decoratief kompas in Energiek Ondernemen-stijl. */
export function Compass({ className = "size-40" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <linearGradient id="cmp-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf3c" />
          <stop offset="0.55" stopColor="#ee7203" />
          <stop offset="1" stopColor="#bd3418" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#cmp-ring)" />
      <circle cx="60" cy="60" r="46" fill="#fff" />
      <circle cx="60" cy="60" r="40" fill="none" stroke="#ece3da" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path
          key={a}
          d={a % 90 === 0 ? "M60 60 L62.5 52 L60 22 L57.5 52Z" : "M60 60 L61.5 55 L60 36 L58.5 55Z"}
          fill={a % 90 === 0 ? "#bd3418" : "#f6913a"}
          transform={`rotate(${a} 60 60)`}
        />
      ))}
      <path d="M60 60 L66 54 L82 26 L56 50Z" fill="#fbbf3c" />
      <path d="M60 60 L54 66 L38 94 L64 70Z" fill="#d9d2cb" />
      <circle cx="60" cy="60" r="6" fill="url(#cmp-ring)" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
