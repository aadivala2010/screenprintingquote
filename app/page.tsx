import { CTASection } from "@/components/CTASection";
import { EstimateForm } from "@/components/EstimateForm";
import { HeroSection } from "@/components/HeroSection";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <div className="flex-1">
        <HeroSection />
        <section
          id="estimate"
          className="mx-auto w-full max-w-4xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 lg:px-8"
        >
          <EstimateForm />
        </section>
      </div>
      <CTASection />
    </main>
  );
}
