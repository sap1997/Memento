import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site";
import { SocialIcons } from "./SocialIcons";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/#occasions", label: "Occasions" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#examples", label: "Explore designs" },
      { href: "/#pricing", label: "Pricing" },
      { href: "/blog", label: "Blog" },
    ],
  },
  {
    title: "Surprises",
    links: [
      { href: "/christmas-surprise", label: "Christmas surprise" },
      { href: "/new-year-surprise", label: "New Year surprise" },
      { href: "/birthday-surprise", label: "Birthday surprise" },
      { href: "/anniversary-surprise", label: "Anniversary surprise" },
      { href: "/love-letter", label: "Love letter" },
      { href: "/personalised-digital-gifts", label: "All digital gifts" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Wishora" },
      { href: `mailto:${siteConfig.contactEmail}`, label: "Contact" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/refunds", label: "Refund policy" },
    ],
  },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-ivory-100">
      <Container className="py-14 lg:py-18">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 font-display text-xl text-plum-900 italic">{siteConfig.tagline}</p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">
              Wishora turns what you feel into a personalised digital surprise — opened with a tap, remembered
              for years.
            </p>
            <div className="mt-6">
              <SocialIcons />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="eyebrow text-plum-800">{column.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith("mailto:") ? (
                        <a href={link.href} className="text-[0.9375rem] text-ink-muted transition-colors hover:text-plum-900">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="text-[0.9375rem] text-ink-muted transition-colors hover:text-plum-900">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Wishora. All rights reserved.</p>
          <p>Made with care in India · Prices in INR</p>
        </div>
      </Container>
    </footer>
  );
}
