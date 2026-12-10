import { Container } from "@/components/ui";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50rem_25rem_at_50%_-10%,var(--color-brand-100),transparent)]" />
      <Container className="grid min-h-[70vh] place-items-center py-16">
        <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl shadow-brand-900/5 sm:p-10">
          {children}
        </div>
      </Container>
    </section>
  );
}
