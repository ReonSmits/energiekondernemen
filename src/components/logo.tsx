import Image from "next/image";

/** Is het originele logo (public/images/logo.png) aanwezig? Zie next.config.ts en scripts/brand.mjs. */
const hasLogo = process.env.NEXT_PUBLIC_LOGO === "1";

// Benadering van het beeldmerk, voor als het originele logo ontbreekt.
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <LogoMarkPath />
    </svg>
  );
}

/** Het beeldmerk als losse SVG-inhoud (viewBox 0 0 40 40), om in een andere SVG te zetten. */
export function LogoMarkPath() {
  return (
    <>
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
    </>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  // Op een lichte achtergrond het complete originele logo.
  if (hasLogo && !light) {
    return <Image src="/images/logo.png" alt="Energiek Ondernemen" width={2215} height={546} priority className="h-10 w-auto" />;
  }
  return (
    <span className="flex items-center gap-2.5">
      {hasLogo ? <Image src="/images/logo-mark.png" alt="" width={512} height={512} className="size-9" /> : <LogoMark />}
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold text-sun-500">Energiek</span>
        <span className={`text-[17px] font-medium ${light ? "text-white" : "text-brand-700"}`}>ondernemen</span>
      </span>
    </span>
  );
}
