import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingPageView } from "@/components/seo/LandingPageView";
import { getLanding, LANDING_SLUGS, landingUpdatedAt } from "@/content/seo/landings";
import { breadcrumbSchema, faqSchema, productOfferSchema, webPageSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

interface LandingRouteProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDING_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: LandingRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getLanding(slug);
  if (!page) return {};
  return buildPageMetadata({
    title: page.title,
    description: page.description,
    path: `/${page.slug}`,
    keywords: [page.primaryKeyword, ...page.secondaryKeywords],
  });
}

export default async function SeoLandingPage({ params }: LandingRouteProps) {
  const { slug } = await params;
  const page = getLanding(slug);
  if (!page) notFound();

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: `/${page.slug}`, name: page.title, description: page.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Personalised digital gifts", path: "/personalised-digital-gifts" },
            { name: page.h1, path: `/${page.slug}` },
          ]),
          productOfferSchema({
            path: `/${page.slug}`,
            name: page.h1,
            description: page.description,
          }),
          faqSchema(page.faqs),
        ]}
      />
      <LandingPageView page={page} />
      <p className="sr-only">Updated {landingUpdatedAt}</p>
    </>
  );
}
