import type { ReactNode } from "react";
import type { OccasionId } from "@/lib/occasions";

/**
 * Custom duotone occasion icons on a 32px grid. Strokes use currentColor;
 * soft fills use --icon-fill so each occasion can tint its own icon.
 */
const FILL = "var(--icon-fill, currentColor)";

const paths: Record<OccasionId, ReactNode> = {
  birthday: (
    <>
      <rect x="7.5" y="16" width="17" height="9.5" rx="2.5" fill={FILL} stroke="none" />
      <rect x="7.5" y="16" width="17" height="9.5" rx="2.5" />
      <path d="M7.5 19.6c1.4 1.3 2.8 1.3 4.25 0s2.85-1.3 4.25 0 2.85 1.3 4.25 0 2.85-1.3 4.25 0" />
      <path d="M5 25.5h22" />
      <path d="M16 16v-4.5" />
      <path d="M16 5.5c1.5 1.6 1.5 3.2 0 4.1-1.5-.9-1.5-2.5 0-4.1Z" fill="currentColor" />
    </>
  ),
  anniversary: (
    <>
      <circle cx="12.5" cy="19" r="6.5" fill={FILL} stroke="none" />
      <circle cx="12.5" cy="19" r="6.5" />
      <circle cx="19.5" cy="19" r="6.5" />
      <path d="M16 5.5v4M14 7.5h4" />
    </>
  ),
  "i-love-you": (
    <>
      <path
        d="M16 26.5s-9.5-5.6-9.5-12.4A5.2 5.2 0 0 1 16 11a5.2 5.2 0 0 1 9.5 3.1c0 6.8-9.5 12.4-9.5 12.4Z"
        fill={FILL}
      />
      <path d="M23.5 4.5v3M22 6h3" />
    </>
  ),
  sorry: (
    <>
      <path
        d="M16 26.5s-9.5-5.6-9.5-12.4A5.2 5.2 0 0 1 16 11a5.2 5.2 0 0 1 9.5 3.1c0 6.8-9.5 12.4-9.5 12.4Z"
        fill={FILL}
      />
      <rect x="10" y="14.5" width="12" height="5" rx="2.5" transform="rotate(-32 16 17)" fill="var(--icon-paper, #fff)" />
      <path d="M15.2 16.4h.01M16.8 17.6h.01" strokeWidth="2.2" />
    </>
  ),
  "thank-you": (
    <>
      <path d="M16 15.5v11" />
      <path d="M16 22c-3.4 0-5.6-1.9-6-4.5 3.4-.2 5.6 1.7 6 4.5Z" fill={FILL} />
      <circle cx="16" cy="10" r="2.2" fill="currentColor" stroke="none" />
      <path
        d="M16 7.8c0-2.4 3.2-3 3.6-.6.4 2.4-1.4 2.8-1.4 2.8s2.3-.6 2.7 1.7c.4 2.3-2.6 2.8-3.5.9.5 2.2-2.4 3.4-3.4 1.3-1 2.1-3.9.9-3.4-1.3-.9 1.9-3.9 1.4-3.5-.9.4-2.3 2.7-1.7 2.7-1.7s-1.8-.4-1.4-2.8c.4-2.4 3.6-1.8 3.6.6Z"
        fill={FILL}
      />
    </>
  ),
  friendship: (
    <>
      <ellipse cx="11.5" cy="11" rx="5" ry="6" fill={FILL} />
      <ellipse cx="20.5" cy="9.5" rx="5" ry="6" />
      <path d="M11.5 17c0 3 2.5 5.5 4.5 10M20.5 15.5c0 3.6-2.5 6.5-4.5 11.5" />
    </>
  ),
  proposal: (
    <>
      <circle cx="16" cy="20" r="7" />
      <path d="m12.5 9 2-3h3l2 3-3.5 3.6L12.5 9Z" fill={FILL} />
      <path d="M12.5 9h7" />
    </>
  ),
  "missing-you": (
    <>
      <path d="M21 5.5a10.5 10.5 0 1 0 5.6 16.8A8.6 8.6 0 0 1 21 5.5Z" fill={FILL} />
      <path d="M8.5 6v3M7 7.5h3" />
      <path d="M26 12.5v2M25 13.5h2" />
    </>
  ),
  congratulations: (
    <>
      <path d="M10.5 5.5h11v6.5a5.5 5.5 0 0 1-11 0V5.5Z" fill={FILL} />
      <path d="M10.5 8H7.5a3.5 3.5 0 0 0 3.6 4.4M21.5 8h3a3.5 3.5 0 0 1-3.6 4.4" />
      <path d="M16 17.5v4.5" />
      <path d="M11.5 26.5h9l-1-4.5h-7l-1 4.5Z" />
    </>
  ),
  "just-because": (
    <>
      <path
        d="M14 6c.5 4.6 2.6 7.4 8.5 9-5.9 1.6-8 4.4-8.5 9-.5-4.6-2.6-7.4-8.5-9 5.9-1.6 8-4.4 8.5-9Z"
        fill={FILL}
      />
      <path d="M24 4.5v4M22 6.5h4M24.5 21v3M23 22.5h3" />
    </>
  ),
  christmas: (
    <>
      <path d="M16 5.5 9.5 14h4L8.5 21h15l-5-7h4L16 5.5Z" fill={FILL} />
      <path d="M16 5.5 9.5 14h4L8.5 21h15l-5-7h4L16 5.5Z" />
      <path d="M14 21h4v3.5h-4Z" fill={FILL} />
      <path d="M16 3.5v2" />
      <circle cx="16" cy="3.2" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  "new-year": (
    <>
      <circle cx="16" cy="16" r="9.5" fill={FILL} />
      <circle cx="16" cy="16" r="9.5" />
      <path d="M16 9.5v7l4.5 2.5" />
      <path d="M16 6.5v1.5M25.5 16h-1.5M16 25.5v-1.5M6.5 16H8" />
    </>
  ),
};

interface OccasionIconProps {
  occasion: OccasionId;
  className?: string;
}

export function OccasionIcon({ occasion, className }: OccasionIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[occasion]}
    </svg>
  );
}
