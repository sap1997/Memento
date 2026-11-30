export const siteConfig = {
  name: "Wishora",
  tagline: "Make Every Feeling a Celebration.",
  description:
    "Create personalised digital surprises for birthdays, anniversaries and every feeling in between. No app or login needed to open.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contactEmail: "hello@wishora.in",
  // Update these to the official handles before launch.
  social: {
    instagram: "https://www.instagram.com/wishora",
    youtube: "https://www.youtube.com/@wishora",
    x: "https://x.com/wishora",
  },
} as const;

export const NAV_LINKS = [
  { href: "/#occasions", label: "Occasions" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#examples", label: "Explore designs" },
  { href: "/#pricing", label: "Pricing" },
] as const;
