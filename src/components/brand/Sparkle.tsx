import type { SVGProps } from "react";

/** Four-point sparkle — Wishora's recurring motif (also the dot of the wordmark's "i"). */
export function Sparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M12 0c.6 5.6 3.4 9.2 12 12-8.6 2.8-11.4 6.4-12 12-.6-5.6-3.4-9.2-12-12C8.6 9.2 11.4 5.6 12 0Z"
      />
    </svg>
  );
}
