import Image from "next/image";

/** Screenshot uit de online omgeving in een eenvoudig browservenster. De gegevens erin zijn verzonnen. */
export function Screenshot({
  src,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-brand-900/10 ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line bg-paper px-3 py-2" aria-hidden>
        <span className="size-2.5 rounded-full bg-brand-300" />
        <span className="size-2.5 rounded-full bg-sun-300" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="ml-3 h-4 flex-1 rounded-full bg-white" />
      </div>
      <Image src={src} alt={alt} width={1600} height={1000} sizes={sizes} priority={priority} className="block h-auto w-full" />
    </div>
  );
}
