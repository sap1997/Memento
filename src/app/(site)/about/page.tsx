import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/layout/ProsePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "About Wishora",
  description: "Why we built Wishora — personalised digital surprises for birthdays, anniversaries and every feeling worth celebrating.",
  path: "/about",
});

const PRINCIPLES = [
  {
    title: "Feelings first",
    body: "We sell moments, not greeting cards. Every animation exists to make someone feel seen.",
  },
  {
    title: "Private by default",
    body: "Surprises live behind unguessable links, stay out of search engines and expire on schedule.",
  },
  {
    title: "Effortless to open",
    body: "No app, no login, no friction. One tap on a phone and the moment begins.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/about",
            name: "About Wishora",
            description: "Why we built Wishora.",
            type: "AboutPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <ProsePage
        eyebrow="About Wishora"
        title="Make every feeling a celebration."
        intro="Some things are hard to say and easy to forget. Wishora helps you say them beautifully — with a personalised surprise they can open anywhere, in seconds."
      >
        <section>
          <h2 className="text-display-md text-plum-900">Why we exist</h2>
          <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink">
            A text message disappears into a chat. A card gets lost in a drawer. We wanted something in between: a
            small, crafted experience that feels like unwrapping a real gift — made by you, for one person.
          </p>
        </section>

        <section>
          <h2 className="text-display-md text-plum-900">What we believe</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="rounded-card bg-white p-5 ring-1 ring-line">
                <h3 className="text-lg text-plum-900">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-display-md text-plum-900">Explore</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink">
            <li>
              <Link href="/birthday-surprise" className="font-bold text-coral-700 underline-offset-4 hover:underline">
                Birthday surprises
              </Link>
            </li>
            <li>
              <Link href="/anniversary-surprise" className="font-bold text-coral-700 underline-offset-4 hover:underline">
                Anniversary surprises
              </Link>
            </li>
            <li>
              <Link href="/blog" className="font-bold text-coral-700 underline-offset-4 hover:underline">
                Guides on the Wishora blog
              </Link>
            </li>
          </ul>
        </section>

        <section className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1.0625rem] text-ink">
            Questions or ideas?{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-bold text-coral-700 underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
          </p>
          <ButtonLink href="/create">
            Create a Surprise
            <ButtonArrow />
          </ButtonLink>
        </section>
      </ProsePage>
    </>
  );
}
