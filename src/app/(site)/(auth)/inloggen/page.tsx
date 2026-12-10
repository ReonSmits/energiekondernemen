import type { Metadata } from "next";
import Link from "next/link";
import { demoCode, isDemo } from "@/lib/demo";
import { DemoCodeLogin, DemoLogin } from "./demo-login";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Inloggen", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/inloggen">) {
  const sp = await searchParams;
  if (isDemo()) {
    return (
      <>
        <h1 className="text-3xl font-bold">Bekijk de demo</h1>
        <p className="mt-2 text-ink-soft">Kies hoe je de omgeving wilt bekijken. Je logt direct in, zonder e-mail.</p>
        {sp.demo && <p className="mt-4 rounded-xl bg-sun-300/30 px-4 py-3 text-sm">De demo wordt net hersteld. Probeer het over een minuut opnieuw.</p>}
        <DemoLogin />
      </>
    );
  }
  return (
    <>
      <h1 className="text-3xl font-bold">Inloggen</h1>
      <p className="mt-2 text-ink-soft">Je ontvangt een veilige inloglink per e-mail. Geen wachtwoord nodig.</p>
      {sp.verlopen && (
        <p className="mt-4 rounded-xl bg-sun-300/30 px-4 py-3 text-sm">Deze link is verlopen of al gebruikt. Vraag een nieuwe aan.</p>
      )}
      {sp.uitgelogd && <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm">Je bent uitgelogd.</p>}
      <LoginForm />
      <p className="mt-6 text-center text-sm text-ink-soft">
        Nog geen account? Je coach nodigt je uit.{" "}
        <Link href="/contact" className="font-semibold text-brand-700 hover:underline">
          Kennismaken met een coach
        </Link>
      </p>
      {demoCode() && <DemoCodeLogin wrongCode={sp.democode === "fout"} />}
    </>
  );
}
