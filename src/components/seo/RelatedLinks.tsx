import Link from "next/link";

export interface RelatedLink {
  href: string;
  title: string;
  description?: string;
}

export function RelatedLinks({
  id = "related",
  title = "Related surprises",
  links,
}: {
  id?: string;
  title?: string;
  links: readonly RelatedLink[];
}) {
  if (links.length === 0) return null;
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} className="font-display text-display-md text-plum-900">
        {title}
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="block h-full rounded-card bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-soft"
            >
              <span className="font-display text-xl text-plum-900">{link.title}</span>
              {link.description ? <span className="mt-1 block text-sm text-ink-muted">{link.description}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
