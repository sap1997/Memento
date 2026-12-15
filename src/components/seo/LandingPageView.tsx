import Link from "next/link";
import { ExampleScene } from "@/components/landing/ExampleScene";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/seo/FaqSection";
import { PricingStrip } from "@/components/seo/PricingStrip";
import { RelatedLinks } from "@/components/seo/RelatedLinks";
import { SeoCta } from "@/components/seo/SeoCta";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getArticle } from "@/content/blog/articles";
import { getLanding, type LandingPage } from "@/content/seo/landings";
import { createHref } from "@/lib/create-flow";
import { EXAMPLE_GIFTS } from "@/lib/examples";
import { LandingViewTracker } from "@/components/seo/LandingViewTracker";

export function LandingPageView({ page }: { page: LandingPage }) {
  const examples = EXAMPLE_GIFTS.filter((ex) => (page.exampleIds ?? []).includes(ex.id));
  const relatedLandings = (page.relatedSlugs ?? [])
    .map((slug) => getLanding(slug))
    .filter((p): p is LandingPage => Boolean(p))
    .slice(0, 6);
  const relatedArticles = (page.relatedBlogSlugs ?? [])
    .map((slug) => getArticle(slug))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <article className="pb-20 lg:pb-28">
      <LandingViewTracker slug={page.slug} />
      <div className="grain relative overflow-hidden border-b border-line bg-[radial-gradient(55%_40%_at_90%_0%,var(--color-blush-200),transparent_70%),linear-gradient(180deg,var(--color-ivory-50),var(--color-blush-50))] pt-28 pb-14 lg:pt-32">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Surprises", href: "/personalised-digital-gifts" },
              { label: page.h1 },
            ]}
          />
          <p className="eyebrow mt-8 text-coral-700">{page.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-display-xl text-plum-900 text-balance">{page.h1}</h1>
          <div className="mt-6 max-w-2xl space-y-4 text-[1.0625rem] leading-relaxed text-ink-muted">
            {page.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={createHref({ occasion: page.occasionId ?? undefined, package: page.packageHint })} size="lg">
              {page.ctaLabel}
              <ButtonArrow />
            </ButtonLink>
            <ButtonLink href="/#examples" size="lg" variant="secondary">
              See sample experiences
            </ButtonLink>
          </div>
        </Container>
      </div>

      <Container className="mt-14 max-w-3xl lg:max-w-[76rem]">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
            {page.sections.map((section) => (
              <section key={section.heading} className="mt-12 first:mt-0">
                <h2 className="font-display text-display-md text-plum-900">{section.heading}</h2>
                <div className="mt-4 space-y-4 text-[1.0625rem] leading-relaxed text-ink">
                  {section.body.map((paragraph) => (
                    <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}

            {examples.length > 0 ? (
              <section className="mt-14" aria-labelledby="landing-examples-title">
                <h2 id="landing-examples-title" className="font-display text-display-md text-plum-900">
                  What it can look like
                </h2>
                <p className="mt-3 text-ink-muted">Sample experiences — yours will carry your names and words.</p>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {examples.map((example) => (
                    <li key={example.id} className="rounded-[1.4rem] bg-white p-2 ring-1 ring-line">
                      <ExampleScene example={example} />
                      <div className="px-3 pt-3 pb-2">
                        <Link
                          href={`/examples/${example.id}`}
                          className="text-sm font-bold text-coral-700 underline-offset-4 hover:underline"
                        >
                          See sample
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <PricingStrip occasionId={page.occasionId} highlight={page.packageHint ?? "premium"} />
            <FaqSection items={page.faqs} />
            <SeoCta
              title={page.h1}
              description="Preview before you pay. They open a private link — no app, no login."
              label={page.ctaLabel}
              occasionId={page.occasionId}
              packageId={page.packageHint}
            />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4 rounded-panel bg-white p-6 ring-1 ring-line">
              <p className="eyebrow text-coral-700">Quick start</p>
              <p className="font-display text-2xl text-plum-900">Ready in a few minutes</p>
              <ol className="space-y-3 text-sm text-ink-muted">
                <li>1. Choose this occasion</li>
                <li>2. Write their message</li>
                <li>3. Preview the reveal</li>
                <li>4. Pay once and share the link</li>
              </ol>
              <ButtonLink
                href={createHref({ occasion: page.occasionId ?? undefined, package: page.packageHint })}
                className="w-full justify-center"
              >
                {page.ctaLabel}
              </ButtonLink>
              <p className="text-xs text-ink-subtle">From ₹49 · Premium ₹99 · Ultimate ₹199</p>
            </div>
          </aside>
        </div>

        <RelatedLinks
          title="Related surprises"
          links={relatedLandings.map((p) => ({
            href: `/${p.slug}`,
            title: p.h1,
            description: p.description,
          }))}
        />

        {relatedArticles.length > 0 ? (
          <RelatedLinks
            id="related-guides"
            title="Guides that help"
            links={relatedArticles.map((article) => ({
              href: `/blog/${article!.slug}`,
              title: article!.title,
              description: article!.description,
            }))}
          />
        ) : null}
      </Container>
    </article>
  );
}
