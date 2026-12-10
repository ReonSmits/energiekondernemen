import Link from "next/link";
import { Logo } from "@/components/logo";

export default function ShareNotFound() {
  return (
    <main id="inhoud" className="grid min-h-dvh place-items-center bg-paper px-5 py-16">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-line sm:p-10">
        <Logo />
        <h1 className="mt-8 text-3xl font-bold">Deze link werkt niet (meer)</h1>
        <p className="mt-2 text-ink-soft">
          De link is verlopen, vervangen door een nieuwe of uitgezet. Vraag degene die je de link stuurde om een nieuwe.
        </p>
        <Link href="/" className="mt-6 inline-flex font-semibold text-brand-700 hover:underline">
          Naar energiekondernemen.nl →
        </Link>
      </div>
    </main>
  );
}
