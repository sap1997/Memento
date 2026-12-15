import { PACKAGE_LIST } from "@/lib/packages";
import { formatPaise } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export type SchemaGraph = Record<string, unknown>;

export function organizationSchema(): SchemaGraph {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: absoluteUrl("/"),
    email: siteConfig.contactEmail,
    description: siteConfig.description,
    slogan: siteConfig.tagline,
    logo: absoluteUrl("/icon.svg"),
    sameAs: [siteConfig.social.instagram, siteConfig.social.youtube, siteConfig.social.x],
    areaServed: { "@type": "Country", name: "India" },
  };
}

export function websiteSchema(): SchemaGraph {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: absoluteUrl("/"),
    description: siteConfig.description,
    inLanguage: "en-IN",
    publisher: { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") },
  };
}

export function breadcrumbSchema(items: ReadonlyArray<{ name: string; path: string }>): SchemaGraph {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function webPageSchema(input: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage";
}): SchemaGraph {
  return {
    "@context": "https://schema.org",
    "@type": input.type ?? "WebPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: absoluteUrl("/") },
    inLanguage: "en-IN",
  };
}

/** Product + Offer schema from the real package catalogue. No invented ratings. */
export function productOfferSchema(input?: { path?: string; name?: string; description?: string }): SchemaGraph {
  const offers = PACKAGE_LIST.map((pkg) => ({
    "@type": "Offer",
    name: `${pkg.name} — ${formatPaise(pkg.pricePaise)}`,
    price: (pkg.pricePaise / 100).toFixed(2),
    priceCurrency: "INR",
    availability: "https://schema.org/InStock",
    url: absoluteUrl(input?.path ?? "/#pricing"),
    description: pkg.tagline,
  }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input?.name ?? "Wishora personalised digital surprise",
    description:
      input?.description ??
      "A personalised digital surprise with an animated reveal, your message and optional photos. One-time payment, private link.",
    brand: { "@type": "Brand", name: siteConfig.name },
    category: "Digital gifts",
    offers,
  };
}

export function faqSchema(faqs: ReadonlyArray<{ question: string; answer: string }>): SchemaGraph | null {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function articleSchema(input: {
  path: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  authorName: string;
}): SchemaGraph {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt,
    author: { "@type": "Organization", name: input.authorName },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") },
    },
    mainEntityOfPage: absoluteUrl(input.path),
    inLanguage: "en-IN",
  };
}

/** Serialises JSON-LD for a `<script type="application/ld+json">` tag. */
export function jsonLd(data: SchemaGraph | Array<SchemaGraph | null | undefined>): string {
  const cleaned = Array.isArray(data) ? data.filter((item): item is SchemaGraph => Boolean(item)) : data;
  return JSON.stringify(cleaned);
}
