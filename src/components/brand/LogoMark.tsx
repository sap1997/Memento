import { useSvgId } from "@/components/objects/useSvgId";

interface LogoMarkProps {
  className?: string;
  /** "color" for light backgrounds, "light" for dark backgrounds. */
  tone?: "color" | "light";
}

/** A gift bow whose two loops read as a heart — the Wishora symbol. */
export function LogoMark({ className, tone = "color" }: LogoMarkProps) {
  const id = useSvgId();
  const loop = `${id}-loop`;
  const light = tone === "light";

  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={loop} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light ? "#ffd9cf" : "#f6836b"} />
          <stop offset="1" stopColor={light ? "#f6836b" : "#cf4e35"} />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${loop})`}
        d="M20 21.5C16.4 12.7 7.6 9.6 5.6 15.6c-1.7 5.1 5.3 8.6 14.4 5.9Z"
      />
      <path
        fill={`url(#${loop})`}
        d="M20 21.5c3.6-8.8 12.4-11.9 14.4-5.9 1.7 5.1-5.3 8.6-14.4 5.9Z"
      />
      <path
        fill={light ? "#fbe3dc" : "#a93b26"}
        opacity={light ? 0.55 : 0.35}
        d="M20 21.5c-2.6-4.6-7.6-6.6-9.6-4.8 2.9.6 6.2 2.4 9.6 4.8Zm0 0c2.6-4.6 7.6-6.6 9.6-4.8-2.9.6-6.2 2.4-9.6 4.8Z"
      />
      <path
        fill={light ? "#fffcf7" : "#4a2142"}
        d="M18.6 23.2 13.4 33.6l3.7-.5 1.6 2.9 2.4-11.9Zm2.8 0 5.2 10.4-3.7-.5-1.6 2.9-2.4-11.9Z"
      />
      <ellipse cx="20" cy="22" rx="3.3" ry="3" fill={light ? "#fffcf7" : "#4a2142"} />
    </svg>
  );
}
