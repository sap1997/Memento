import { useSvgId } from "./useSvgId";
import { cn } from "@/lib/cn";

interface EnvelopeProps {
  className?: string;
  /** "sealed" shows the wax seal; "open" shows the flap up and a letter peeking out. */
  state?: "sealed" | "open";
  /** Plain-text lines shown on the peeking letter. */
  letterLines?: readonly string[];
}

const paper = (pct: number) => `color-mix(in oklab, var(--occ-paper) ${pct}%, #5a3a3a)`;

export function Envelope({ className, state = "sealed", letterLines = [] }: EnvelopeProps) {
  const uid = useSvgId();
  const ids = {
    back: `env-back-${uid}`,
    left: `env-left-${uid}`,
    bottom: `env-bottom-${uid}`,
    flap: `env-flap-${uid}`,
    seal: `env-seal-${uid}`,
    shadow: `env-shadow-${uid}`,
  };
  const open = state === "open";

  return (
    <svg viewBox="0 0 260 200" className={cn("overflow-visible", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={ids.back} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: paper(82) }} />
          <stop offset="1" style={{ stopColor: paper(90) }} />
        </linearGradient>
        <linearGradient id={ids.left} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: paper(97) }} />
          <stop offset="1" style={{ stopColor: paper(91) }} />
        </linearGradient>
        <linearGradient id={ids.bottom} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: "var(--occ-paper)" }} />
          <stop offset="1" style={{ stopColor: paper(94) }} />
        </linearGradient>
        <linearGradient id={ids.flap} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--occ-paper)" }} />
          <stop offset="1" style={{ stopColor: paper(93) }} />
        </linearGradient>
        <radialGradient id={ids.seal} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--occ-accent) 70%, #fff)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--occ-accent)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--occ-accent) 70%, #000)" }} />
        </radialGradient>
        <radialGradient id={ids.shadow}>
          <stop offset="0" stopColor="#1c0a18" stopOpacity="0.28" />
          <stop offset="1" stopColor="#1c0a18" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="130" cy="190" rx="120" ry="10" fill={`url(#${ids.shadow})`} />

      {/* Back of envelope */}
      <rect x="10" y="40" width="240" height="144" rx="10" fill={`url(#${ids.back})`} />

      {open ? (
        <>
          <path d="M10 46 Q10 40 16 38 L130 -18 L244 38 Q250 40 250 46 Z" fill={paper(86)} />
          {/* Letter */}
          <g>
            <rect x="30" y="-6" width="200" height="150" rx="4" fill="#fffdf9" />
            <rect x="30" y="-6" width="200" height="150" rx="4" fill="var(--occ-paper)" opacity="0.6" />
            {letterLines.length > 0
              ? letterLines.slice(0, 3).map((line, index) => (
                  <text
                    key={line}
                    x="48"
                    y={22 + index * 22}
                    style={{
                      fill: "var(--occ-paper-ink)",
                      fontFamily: "var(--font-display)",
                      fontStyle: index === 0 ? "italic" : "normal",
                      fontSize: index === 0 ? 17 : 12.5,
                    }}
                  >
                    {line}
                  </text>
                ))
              : [0, 1, 2].map((i) => (
                  <rect key={i} x="48" y={14 + i * 18} width={i === 2 ? 96 : 164} height="5" rx="2.5" fill={paper(80)} />
                ))}
          </g>
        </>
      ) : null}

      {/* Front pockets */}
      <path d="M10 50 L122 124 Q130 129 138 124 L250 50 L250 174 Q250 184 240 184 L20 184 Q10 184 10 174 Z" fill={`url(#${ids.left})`} />
      <path d="M10 182 L116 108 Q130 99 144 108 L250 182 Q248 184 240 184 L20 184 Q12 184 10 182 Z" fill={`url(#${ids.bottom})`} />
      <path d="M116 108 Q130 99 144 108" fill="none" stroke={paper(84)} strokeWidth="1" opacity="0.7" />

      {open ? null : (
        <>
          {/* Closed flap */}
          <path d="M10 48 Q10 40 18 40 L242 40 Q250 40 250 48 L140 126 Q130 133 120 126 Z" fill={`url(#${ids.flap})`} />
          <path d="M14 44 L126 122 Q130 125 134 122 L246 44" fill="none" stroke={paper(85)} strokeWidth="1.2" opacity="0.8" />
          {/* Wax seal */}
          <g transform="translate(130 124)">
            <path
              d="M0-21c4 0 6 3 9.5 3.5S17-15 18-11s-1.5 6 0 10-1 7-4 9.5-4 6-8 7-5.5 2.5-6 2.5-2-1.5-6-2.5-5-4.5-8-7-5.5-5.5-4-9.5-1-6 0-10 4.5-4.5 8.5-5S-4-21 0-21Z"
              fill={`url(#${ids.seal})`}
            />
            <circle r="11.5" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
            <path
              d="M0 6.2S-7.2 2-7.2-3a3.8 3.8 0 0 1 7.2-1.7A3.8 3.8 0 0 1 7.2-3C7.2 2 0 6.2 0 6.2Z"
              fill="#fff"
              opacity="0.38"
            />
          </g>
        </>
      )}
    </svg>
  );
}
