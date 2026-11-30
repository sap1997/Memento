import { ExamplesSection } from "@/components/landing/ExamplesSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { OccasionsSection } from "@/components/landing/OccasionsSection";
import { PricingSection } from "@/components/landing/PricingSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <OccasionsSection />
      <HowItWorks />
      <ExamplesSection />
      <PricingSection />
      <FinalCta />
    </>
  );
}
