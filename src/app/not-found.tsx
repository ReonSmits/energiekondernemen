import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Button, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <>
    <Header />
    <Container className="grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-3xl font-bold">Deze pagina bestaat niet</h1>
        <p className="mt-3 text-ink-soft">Misschien is de pagina verplaatst of is de link niet juist.</p>
        <Button href="/" className="mt-8">
          Naar de homepage
        </Button>
      </div>
    </Container>
    <Footer />
    </>
  );
}
