import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/seo/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { RelatedLinks } from "@/components/seo/RelatedLinks";
import { SeoCta } from "@/components/seo/SeoCta";
import { Container } from "@/components/ui/Container";
import { BLOG_ARTICLES, getArticle, listArticles } from "@/content/blog/articles";
import { getLanding } from "@/content/seo/landings";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

interface BlogArticleProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: BlogArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return buildPageMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
    type: "article",
    publishedTime: `${article.publishedAt}T00:00:00+05:30`,
    modifiedTime: `${article.updatedAt}T00:00:00+05:30`,
    authors: [article.author.name],
    keywords: [article.primaryKeyword, ...article.tags],
  });
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default async function BlogArticlePage({ params }: BlogArticleProps) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const relatedLandings = article.relatedLandingSlugs
    .map((s) => getLanding(s))
    .filter(Boolean)
    .slice(0, 4);
  const relatedArticles = listArticles()
    .filter((a) => article.relatedArticleSlugs.includes(a.slug))
    .slice(0, 3);
  const primaryOccasion = article.occasionIds?.[0] ?? null;

  return (
    <>
      <JsonLd
        data={[
          articleSchema({
            path: `/blog/${article.slug}`,
            title: article.title,
            description: article.description,
            publishedAt: article.publishedAt,
            updatedAt: article.updatedAt,
            authorName: article.author.name,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.title, path: `/blog/${article.slug}` },
          ]),
          faqSchema(article.faqs ?? []),
        ]}
      />
      <article className="pt-28 pb-20 lg:pt-32 lg:pb-28">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: article.title },
            ]}
          />
          <header className="mx-auto mt-8 max-w-3xl">
            <p className="eyebrow text-coral-700">{article.tags[0] ?? "Guide"}</p>
            <h1 className="mt-3 text-display-xl text-plum-900 text-balance">{article.h1}</h1>
            <p className="mt-5 text-[1.0625rem] text-ink-muted">{article.description}</p>
            <p className="mt-5 text-sm text-ink-muted">
              By <span className="font-bold text-plum-900">{article.author.name}</span>
              <span aria-hidden="true"> · </span>
              <time dateTime={article.publishedAt}>{dateFmt.format(new Date(`${article.publishedAt}T00:00:00Z`))}</time>
              {article.updatedAt !== article.publishedAt ? (
                <>
                  <span aria-hidden="true"> · </span>
                  Updated{" "}
                  <time dateTime={article.updatedAt}>{dateFmt.format(new Date(`${article.updatedAt}T00:00:00Z`))}</time>
                </>
              ) : null}
              <span aria-hidden="true"> · </span>
              {article.readingMinutes} min read
            </p>
          </header>

          <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="min-w-0">
              <ArticleBody blocks={article.body} />
              {article.faqs?.length ? <FaqSection items={article.faqs} /> : null}
              <SeoCta
                title="Turn the idea into a surprise"
                description="Write their name, your message and optional photos. Preview, pay once, share a private link."
                label="Create a surprise"
                occasionId={primaryOccasion}
              />
            </div>
            <aside className="space-y-6 lg:pt-2">
              <ArticleToc items={article.toc} />
              <div className="rounded-panel bg-ivory-100 p-5 text-sm text-ink-muted">
                Looking for a ready-made flow?{" "}
                <Link href="/personalised-digital-gifts" className="font-bold text-coral-700 underline-offset-4 hover:underline">
                  Explore digital gifts
                </Link>
                .
              </div>
            </aside>
          </div>

          <RelatedLinks
            title="Related surprises"
            links={relatedLandings.map((p) => ({
              href: `/${p!.slug}`,
              title: p!.h1,
              description: p!.description,
            }))}
          />
          <RelatedLinks
            id="related-articles"
            title="Keep reading"
            links={relatedArticles.map((a) => ({
              href: `/blog/${a.slug}`,
              title: a.title,
              description: a.description,
            }))}
          />
        </Container>
      </article>
    </>
  );
}
