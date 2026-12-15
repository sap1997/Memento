import type { Metadata } from "next";
import { ExamplesSection } from "@/components/landing/ExamplesSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { OccasionsSection } from "@/components/landing/OccasionsSection";
import { PopularSurprises } from "@/components/landing/PopularSurprises";
import { PricingSection } from "@/components/landing/PricingSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema, productOfferSchema, websiteSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
  keywords: [
    "personalised digital gifts India",
    "online birthday surprise",
    "anniversary surprise online",
    "digital love letter",
    "create digital gift online",
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationSchema(), websiteSchema(), productOfferSchema({ path: "/#pricing" })]} />
      <Hero />
      <OccasionsSection />
      <HowItWorks />
      <ExamplesSection />
      <PopularSurprises />
      <PricingSection />
      <FinalCta />
    </>
  );
}
