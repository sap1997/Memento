import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { listArticles } from "@/content/blog/articles";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Wishora Blog: Surprise Ideas & Digital Gift Guides",
  description:
    "Practical guides for birthday surprises, anniversary ideas, love letters, apologies and personalised digital gifts — written for real people in India and beyond.",
  path: "/blog",
});

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function BlogIndexPage() {
  const articles = listArticles();
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/blog",
            name: "Wishora Blog",
            description: "Guides and ideas for personalised digital surprises.",
            type: "CollectionPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        ]}
      />
      <div className="pt-28 pb-20 lg:pt-32 lg:pb-28">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
          <p className="eyebrow mt-8 text-coral-700">Guides & ideas</p>
          <h1 className="mt-3 max-w-3xl text-display-xl text-plum-900">Ideas that help you make someone feel special</h1>
          <p className="mt-4 max-w-2xl text-[1.0625rem] text-ink-muted">
            Birthday plans, anniversary ideas, love letters and apologies — written to be useful, not fluffy.
          </p>

          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {articles.map((article) => (
              <li key={article.slug}>
                <article className="flex h-full flex-col rounded-panel bg-white p-6 ring-1 ring-line transition-shadow hover:shadow-soft sm:p-7">
                  <p className="text-xs font-bold tracking-wide text-ink-muted uppercase">
                    {dateFmt.format(new Date(`${article.publishedAt}T00:00:00Z`))} · {article.readingMinutes} min read
                  </p>
                  <h2 className="mt-3 font-display text-2xl text-plum-900">
                    <Link href={`/blog/${article.slug}`} className="hover:text-coral-700">
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2 flex-1 text-[0.9875rem] leading-relaxed text-ink-muted">{article.description}</p>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="mt-5 text-sm font-bold text-coral-700 underline-offset-4 hover:underline"
                  >
                    Read guide →
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </>
  );
}
