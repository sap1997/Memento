import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/content/blog/articles";
import { LANDING_SLUGS, landingUpdatedAt } from "@/content/seo/landings";
import { absoluteUrl } from "@/lib/seo";
import { marketingPaths } from "@/lib/sitemap-entries";

export default function sitemap(): MetadataRoute.Sitemap {
  const latestBlog = BLOG_ARTICLES.reduce(
    (max, article) => (article.updatedAt > max ? article.updatedAt : max),
    "2026-11-15",
  );
  return marketingPaths({
    landingSlugs: LANDING_SLUGS,
    blogSlugs: BLOG_ARTICLES.map((a) => a.slug),
    landingUpdated: landingUpdatedAt,
    blogUpdated: latestBlog,
  }).map((entry) => ({
    url: absoluteUrl(entry.path),
    lastModified: entry.lastModified ? new Date(entry.lastModified) : new Date(),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
