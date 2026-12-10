import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { LogoMark } from "./logo";

/** Bestaat dit bestand in public/? Wordt bij de build bepaald (de site-pagina's zijn statisch). */
export const hasPublicFile = (src: string) => existsSync(path.join(process.cwd(), "public", src));

type Props = { src: string; alt: string; width: number; height: number; className?: string; sizes?: string; priority?: boolean };

/**
 * Foto uit public/. Ontbreekt het bestand nog, dan een rustige vervanging in de huisstijl,
 * zodat de pagina klopt en de foto verschijnt zodra het bestand is toegevoegd.
 */
export function Photo({ src, alt, width, height, className = "", sizes, priority }: Props) {
  if (hasPublicFile(src)) {
    return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={alt}
      style={{ aspectRatio: `${width} / ${height}` }}
      className={`grid place-items-center bg-gradient-to-br from-sun-300/60 via-brand-100 to-brand-200 ${className}`}
    >
      <LogoMark className="size-16 opacity-60" />
    </div>
  );
}
