import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isDemo } from "@/lib/demo";
import { RegisterForm } from "./register-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Account aanmaken", robots: { index: false } };

export default function RegisterPage() {
  if (isDemo()) redirect("/inloggen");
  return (
    <>
      <h1 className="text-3xl font-bold">Start je analyse</h1>
      <p className="mt-2 text-ink-soft">
        Maak een persoonlijke omgeving aan. Je gegevens worden versleuteld opgeslagen en alleen gedeeld met je eigen coach.
      </p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-ink-soft">
        Al een account?{" "}
        <Link href="/inloggen" className="font-semibold text-brand-700 hover:underline">
          Inloggen
        </Link>
      </p>
    </>
  );
}
