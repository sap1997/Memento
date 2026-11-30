import { siteConfig } from "@/lib/site";

const ICONS = {
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor" stroke="none" />
    </>
  ),
  x: <path d="M4.5 4.5 19.5 19.5M19.5 4.5l-6.2 6.2M10.7 13.3 4.5 19.5" />,
} as const;

const LABELS: Record<keyof typeof ICONS, string> = {
  instagram: "Wishora on Instagram",
  youtube: "Wishora on YouTube",
  x: "Wishora on X",
};

export function SocialIcons() {
  return (
    <ul className="flex gap-2">
      {(Object.keys(ICONS) as Array<keyof typeof ICONS>).map((key) => (
        <li key={key}>
          <a
            href={siteConfig.social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={LABELS[key]}
            className="grid size-10 place-items-center rounded-full bg-white text-plum-700 ring-1 ring-line transition-colors hover:bg-plum-800 hover:text-ivory-50 hover:ring-plum-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {ICONS[key]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
