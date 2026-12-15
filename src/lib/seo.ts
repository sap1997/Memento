import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

/** Absolute site origin without a trailing slash. */
export function absoluteUrl(path = "/"): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  /** Override Open Graph title; defaults to `title`. */
  ogTitle?: string;
  ogDescription?: string;
  /** Absolute or site-relative image path. Defaults to the brand OG image. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
  /** Keywords are not a ranking factor; kept short for documentation / parity only. */
  keywords?: string[];
  /** Skip the root `%s · Wishora` title template (use for the homepage). */
  absoluteTitle?: boolean;
}

const DEFAULT_OG = "/og/default";

/** Builds unique Next.js Metadata for an indexable (or explicitly noindex) page. */
export function buildPageMetadata(input: PageSeoInput): Metadata {
  const url = absoluteUrl(input.path);
  const title = input.title;
  const description = input.description;
  const ogTitle = input.ogTitle ?? title;
  const ogDescription = input.ogDescription ?? description;
  const image = input.image?.startsWith("http") ? input.image : absoluteUrl(input.image ?? DEFAULT_OG);
  const imageAlt = input.imageAlt ?? `${siteConfig.name} — ${siteConfig.tagline}`;

  return {
    title: input.absoluteTitle ? { absolute: title } : title,
    description,
    keywords: input.keywords,
    alternates: { canonical: url },
    robots: input.noIndex
      ? { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: siteConfig.name,
      title: ogTitle,
      description: ogDescription,
      locale: "en_IN",
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime,
            authors: input.authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image],
    },
  };
}

/** Truncates a description to a safe meta length without cutting mid-word. */
export function clipDescription(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}
