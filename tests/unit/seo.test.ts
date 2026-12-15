import { describe, expect, it } from "vitest";
import { BLOG_ARTICLES, getArticle, listArticles } from "@/content/blog/articles";
import { getLanding, LANDING_PAGES, LANDING_SLUGS } from "@/content/seo/landings";
import { absoluteUrl, buildPageMetadata, clipDescription } from "@/lib/seo";
import { faqSchema, jsonLd, organizationSchema, productOfferSchema } from "@/lib/schema";
import { marketingPaths } from "@/lib/sitemap-entries";

describe("buildPageMetadata", () => {
  it("sets unique canonical, robots and social tags", () => {
    const meta = buildPageMetadata({
      title: "Birthday Surprise Online",
      description: "Plan a birthday surprise online from ₹49.",
      path: "/birthday-surprise",
    });
    expect(meta.alternates?.canonical).toBe(absoluteUrl("/birthday-surprise"));
    expect(meta.robots).toMatchObject({ index: true, follow: true });
    expect(meta.openGraph?.url).toBe(absoluteUrl("/birthday-surprise"));
    expect(meta.twitter && "card" in meta.twitter ? meta.twitter.card : undefined).toBe("summary_large_image");
  });

  it("supports absolute homepage titles and noindex pages", () => {
    const home = buildPageMetadata({
      title: "Wishora — Make Every Feeling a Celebration.",
      description: "x",
      path: "/",
      absoluteTitle: true,
    });
    expect(home.title).toEqual({ absolute: "Wishora — Make Every Feeling a Celebration." });
    const privateMeta = buildPageMetadata({
      title: "Hidden",
      description: "x",
      path: "/g/x",
      noIndex: true,
    });
    expect(privateMeta.robots).toMatchObject({ index: false, follow: false });
  });

  it("clips descriptions without mid-word cuts", () => {
    const long = "Personalised digital surprises ".repeat(12);
    const clipped = clipDescription(long, 80);
    expect(clipped.endsWith("…")).toBe(true);
    expect(clipped.length).toBeLessThanOrEqual(80);
    expect(clipped).not.toMatch(/\s…$/);
  });
});

describe("landing pages", () => {
  it("registers unique slugs, titles and H1s", () => {
    expect(LANDING_SLUGS.length).toBeGreaterThanOrEqual(14);
    expect(new Set(LANDING_SLUGS).size).toBe(LANDING_SLUGS.length);
    expect(new Set(LANDING_PAGES.map((p) => p.title)).size).toBe(LANDING_PAGES.length);
    expect(new Set(LANDING_PAGES.map((p) => p.h1)).size).toBe(LANDING_PAGES.length);
    expect(new Set(LANDING_PAGES.map((p) => p.description)).size).toBe(LANDING_PAGES.length);
  });

  it("keeps content substantial and cross-linked", () => {
    for (const page of LANDING_PAGES) {
      expect(page.intro.join(" ").length).toBeGreaterThan(280);
      expect(page.sections.length).toBeGreaterThanOrEqual(3);
      expect(page.faqs.length).toBeGreaterThanOrEqual(4);
      expect(page.relatedSlugs.length).toBeGreaterThanOrEqual(3);
      expect(getLanding(page.slug)?.slug).toBe(page.slug);
      for (const related of page.relatedSlugs) {
        expect(getLanding(related), `${page.slug} → ${related}`).toBeDefined();
      }
    }
  });

  it("maps commercial pages to real occasions or the hub", () => {
    expect(getLanding("birthday-surprise")?.occasionId).toBe("birthday");
    expect(getLanding("apology-message")?.occasionId).toBe("sorry");
    expect(getLanding("personalised-digital-gifts")?.occasionId).toBeNull();
  });
});

describe("blog articles", () => {
  it("ships at least five unique publishable articles", () => {
    expect(BLOG_ARTICLES.length).toBeGreaterThanOrEqual(5);
    expect(new Set(BLOG_ARTICLES.map((a) => a.slug)).size).toBe(BLOG_ARTICLES.length);
    expect(listArticles()[0]!.publishedAt >= listArticles().at(-1)!.publishedAt).toBe(true);
  });

  it("has toc anchors that exist in the body and links to landings", () => {
    for (const article of BLOG_ARTICLES) {
      const headingIds = new Set(
        article.body.filter((b) => b.type === "h2" || b.type === "h3").map((b) => (b.type === "h2" || b.type === "h3" ? b.id : "")),
      );
      for (const item of article.toc) expect(headingIds.has(item.id), `${article.slug}#${item.id}`).toBe(true);
      expect(article.body.length).toBeGreaterThan(12);
      expect(article.relatedLandingSlugs.length).toBeGreaterThan(0);
      for (const slug of article.relatedLandingSlugs) {
        expect(getLanding(slug), `${article.slug} landing ${slug}`).toBeDefined();
      }
      expect(getArticle(article.slug)?.slug).toBe(article.slug);
    }
  });
});

describe("schema and sitemap", () => {
  it("emits valid-looking JSON-LD without ratings", () => {
    const product = productOfferSchema();
    const encoded = jsonLd([organizationSchema(), product, faqSchema([{ question: "Q?", answer: "A." }])]);
    expect(encoded).toContain('"@type":"Organization"');
    expect(encoded).toContain('"priceCurrency":"INR"');
    expect(encoded).toContain("49.00");
    expect(encoded).toContain("99.00");
    expect(encoded).toContain("199.00");
    expect(encoded.toLowerCase()).not.toContain("aggregaterating");
    expect(faqSchema([])).toBeNull();
  });

  it("lists marketing URLs and omits private gift routes", () => {
    const entries = marketingPaths({
      landingSlugs: LANDING_SLUGS,
      blogSlugs: BLOG_ARTICLES.map((a) => a.slug),
    });
    const paths = entries.map((e) => e.path);
    expect(paths).toContain("/");
    expect(paths).toContain("/blog");
    expect(paths).toContain("/birthday-surprise");
    expect(paths.some((p) => p.startsWith("/g/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("/s/"))).toBe(false);
    expect(paths).not.toContain("/recover");
    expect(paths).not.toContain("/api");
  });
});
