import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LANDING_PAGES } from "@/content/seo/landings";

const FEATURED = [
  "christmas-surprise",
  "new-year-surprise",
  "birthday-surprise",
  "anniversary-surprise",
  "love-letter",
  "proposal-surprise",
] as const;

/** Homepage internal-linking block for high-intent SEO landings. */
export function PopularSurprises() {
  const pages = FEATURED.map((slug) => LANDING_PAGES.find((p) => p.slug === slug)).filter(Boolean);
  return (
    <section id="popular-surprises" aria-labelledby="popular-surprises-title" className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          id="popular-surprises-title"
          eyebrow="Popular searches"
          title="Find the surprise you came looking for"
          description="Christmas, New Year, birthdays and love letters — each page shows what they open and how to create one."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => (
            <li key={page!.slug}>
              <Link
                href={`/${page!.slug}`}
                className="block h-full rounded-panel bg-white p-6 ring-1 ring-line transition-shadow hover:shadow-soft"
              >
                <p className="eyebrow text-gold-500">{page!.eyebrow}</p>
                <h3 className="mt-2 font-display text-xl text-plum-900">{page!.h1}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{page!.description}</p>
                <span className="mt-4 inline-block text-sm font-bold text-plum-800">Explore →</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-ink-muted">
          Prefer a guide first? Visit the{" "}
          <Link href="/blog" className="font-bold text-plum-800 underline-offset-4 hover:underline">
            Wishora blog
          </Link>{" "}
          or browse all{" "}
          <Link href="/personalised-digital-gifts" className="font-bold text-plum-800 underline-offset-4 hover:underline">
            personalised digital gifts
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}
