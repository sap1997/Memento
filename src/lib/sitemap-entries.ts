import { LEGAL_SLUGS } from "@/content/legal";
import { EXAMPLE_GIFTS } from "@/lib/examples";

export interface SitemapEntry {
  path: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  /** ISO date; optional until content files exist. */
  lastModified?: string;
}

/**
 * Canonical list of indexable marketing URLs. Landing and blog slugs are injected
 * from their content registries so the sitemap cannot drift from the routes.
 */
export function marketingPaths(input: {
  landingSlugs: readonly string[];
  blogSlugs: readonly string[];
  landingUpdated?: string;
  blogUpdated?: string;
}): SitemapEntry[] {
  const core: SitemapEntry[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/about", changeFrequency: "monthly", priority: 0.5 },
    { path: "/create", changeFrequency: "monthly", priority: 0.7 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/#pricing", changeFrequency: "monthly", priority: 0.4 },
  ];

  // Fragment URLs are not separate documents — drop the pricing hash for sitemap.
  const pages = core.filter((e) => !e.path.includes("#"));

  for (const slug of LEGAL_SLUGS) {
    pages.push({ path: `/legal/${slug}`, changeFrequency: "yearly", priority: 0.3 });
  }
  for (const example of EXAMPLE_GIFTS) {
    pages.push({ path: `/examples/${example.id}`, changeFrequency: "monthly", priority: 0.45 });
  }
  for (const slug of input.landingSlugs) {
    pages.push({
      path: `/${slug}`,
      changeFrequency: "weekly",
      priority: 0.9,
      lastModified: input.landingUpdated,
    });
  }
  for (const slug of input.blogSlugs) {
    pages.push({
      path: `/blog/${slug}`,
      changeFrequency: "monthly",
      priority: 0.75,
      lastModified: input.blogUpdated,
    });
  }
  return pages;
}
