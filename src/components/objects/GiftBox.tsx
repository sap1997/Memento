import { useSvgId } from "./useSvgId";
import { cn } from "@/lib/cn";

interface GiftBoxProps {
  className?: string;
  /** "closed" sits still; "lifting" shows the lid raised with light escaping; "open" throws the lid off. */
  state?: "closed" | "lifting" | "open";
}

const LID_TRANSFORMS = {
  closed: undefined,
  lifting: "translate(4px, -34px) rotate(-7deg)",
  open: "translate(-46px, -150px) rotate(-32deg)",
} as const;

const shade = (pct: number) => `color-mix(in oklab, var(--occ-box) ${pct}%, #1c0a18)`;
const tint = (pct: number) => `color-mix(in oklab, var(--occ-box) ${pct}%, #ffffff)`;
const ribbonShade = (pct: number) => `color-mix(in oklab, var(--occ-ribbon) ${pct}%, #3a1a10)`;

/**
 * Tactile gift box drawn in SVG and coloured from the --occ-box / --occ-ribbon
 * theme variables. The lid is its own group so it can animate open.
 */
export function GiftBox({ className, state = "closed" }: GiftBoxProps) {
  const uid = useSvgId();
  const ids = {
    body: `gb-body-${uid}`,
    lid: `gb-lid-${uid}`,
    ribbon: `gb-ribbon-${uid}`,
    bow: `gb-bow-${uid}`,
    shadow: `gb-shadow-${uid}`,
    light: `gb-light-${uid}`,
  };
  const lifting = state !== "closed";

  return (
    <svg viewBox="0 0 240 240" className={cn("overflow-visible", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={ids.body} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: tint(82) }} />
          <stop offset="0.45" style={{ stopColor: "var(--occ-box)" }} />
          <stop offset="1" style={{ stopColor: shade(72) }} />
        </linearGradient>
        <linearGradient id={ids.lid} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: tint(76) }} />
          <stop offset="0.5" style={{ stopColor: tint(94) }} />
          <stop offset="1" style={{ stopColor: shade(80) }} />
        </linearGradient>
        <linearGradient id={ids.ribbon} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: ribbonShade(78) }} />
          <stop offset="0.35" style={{ stopColor: "var(--occ-ribbon)" }} />
          <stop offset="0.6" style={{ stopColor: "color-mix(in oklab, var(--occ-ribbon) 70%, #fff)" }} />
          <stop offset="1" style={{ stopColor: ribbonShade(70) }} />
        </linearGradient>
        <linearGradient id={ids.bow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--occ-ribbon) 78%, #fff)" }} />
          <stop offset="1" style={{ stopColor: ribbonShade(76) }} />
        </linearGradient>
        <radialGradient id={ids.shadow}>
          <stop offset="0" stopColor="#1c0a18" stopOpacity="0.32" />
          <stop offset="1" stopColor="#1c0a18" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ids.light} cx="0.5" cy="1" r="0.9">
          <stop offset="0" style={{ stopColor: "var(--occ-glow)" }} stopOpacity="0.95" />
          <stop offset="1" style={{ stopColor: "var(--occ-glow)" }} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="216" rx="92" ry="12" fill={`url(#${ids.shadow})`} />

      {lifting ? (
        <path
          d={state === "open" ? "M48 108 L-10 -40 L250 -40 L192 108 Z" : "M48 104 L20 20 L220 20 L192 104 Z"}
          fill={`url(#${ids.light})`}
          opacity={state === "open" ? 1 : 0.8}
        />
      ) : null}

      {/* Body */}
      <rect x="44" y="106" width="152" height="104" rx="10" fill={`url(#${ids.body})`} />
      <rect x="44" y="106" width="152" height="14" fill={shade(55)} opacity="0.35" />
      <rect x="106" y="106" width="28" height="104" fill={`url(#${ids.ribbon})`} />
      <rect x="50" y="128" width="4" height="70" rx="2" fill="#fff" opacity="0.18" />

      {/* Lid */}
      <g
        data-part="lid"
        style={{
          transform: LID_TRANSFORMS[state],
          opacity: state === "open" ? 0 : 1,
          transformOrigin: "120px 96px",
          transition:
            state === "lifting"
              ? "transform 700ms var(--ease-soft), opacity 200ms ease"
              : "transform 900ms var(--ease-spring), opacity 500ms ease 400ms",
        }}
      >
        <rect x="34" y="80" width="172" height="34" rx="9" fill={`url(#${ids.lid})`} />
        <rect x="40" y="83" width="160" height="5" rx="2.5" fill="#fff" opacity="0.22" />
        <rect x="104" y="80" width="32" height="34" fill={`url(#${ids.ribbon})`} />

        {/* Bow */}
        <path
          d="M120 82c-9-26-41-35-46-17-4 15 18 23 46 17Z"
          fill={`url(#${ids.bow})`}
        />
        <path
          d="M120 82c9-26 41-35 46-17 4 15-18 23-46 17Z"
          fill={`url(#${ids.bow})`}
        />
        <path d="M120 82c-8-13-24-18-32-13 9 1 21 6 32 13Zm0 0c8-13 24-18 32-13-9 1-21 6-32 13Z" fill={ribbonShade(60)} opacity="0.45" />
        <path d="m115 86-13 24 9-2 4 8 7-28Zm10 0 13 24-9-2-4 8-7-28Z" fill={ribbonShade(84)} />
        <rect x="111" y="73" width="18" height="17" rx="6" fill={`url(#${ids.bow})`} />
        <rect x="114" y="75" width="7" height="4" rx="2" fill="#fff" opacity="0.35" />
      </g>
    </svg>
  );
}
