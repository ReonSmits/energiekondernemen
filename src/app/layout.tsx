import type { Metadata } from "next";
import localFont from "next/font/local";
import { isDemo } from "@/lib/demo";
import { site } from "@/lib/site";
import "./globals.css";

// Lettertypes worden zelf gehost (geen verzoeken naar Google, AVG-vriendelijk). Licentie: SIL OFL.
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900" },
    { path: "../fonts/inter-latin-ext-wght-normal.woff2", weight: "100 900" },
  ],
});
const jakarta = localFont({
  variable: "--font-jakarta",
  display: "swap",
  src: [
    { path: "../fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800" },
    { path: "../fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2", weight: "200 800" },
  ],
});

const unbounded = localFont({
  variable: "--font-unbounded",
  display: "swap",
  src: [
    { path: "../fonts/unbounded-latin-wght-normal.woff2", weight: "200 900" },
    { path: "../fonts/unbounded-latin-ext-wght-normal.woff2", weight: "200 900" },
  ],
});

export const metadata: Metadata = {
  ...(isDemo() ? { robots: { index: false, follow: false } } : {}),
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: site.name,
    title: site.name,
    description: site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={`${inter.variable} ${jakarta.variable} ${unbounded.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#inhoud"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Naar de inhoud
        </a>
        {isDemo() && (
          <div className="bg-ink px-4 py-2 text-center text-sm text-white print:hidden">
            <strong>Demoversie.</strong> Alle personen en gegevens zijn verzonnen. Vul geen echte persoonsgegevens in.{" "}
            <a href="/inloggen" className="font-semibold text-sun-300 underline">
              Bekijk de demo
            </a>
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
