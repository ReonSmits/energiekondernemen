import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main id="inhoud" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
