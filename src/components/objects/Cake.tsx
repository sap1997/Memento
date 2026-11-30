import { useSvgId } from "./useSvgId";
import { cn } from "@/lib/cn";

interface CakeProps {
  className?: string;
  candles?: number;
  /** Indices of candles that are blown out (Phase 3 makes these interactive). */
  extinguished?: readonly number[];
}

const box = (pct: number, mix = "#1c0a18") => `color-mix(in oklab, var(--occ-box) ${pct}%, ${mix})`;

/** [x, y, rotation] for each sprinkle. */
const SPRINKLES: ReadonlyArray<readonly [number, number, number]> = [
  [66, 150, 20],
  [92, 160, -30],
  [124, 152, 45],
  [148, 162, -10],
  [80, 112, 60],
  [118, 116, -40],
];

export function Cake({ className, candles = 3, extinguished = [] }: CakeProps) {
  const uid = useSvgId();
  const sponge = `cake-sponge-${uid}`;
  const flame = `cake-flame-${uid}`;
  const plate = `cake-plate-${uid}`;
  const count = Math.max(1, Math.min(candles, 7));
  const spacing = 64 / Math.max(count - 1, 1);

  return (
    <svg viewBox="0 0 200 200" className={cn("overflow-visible", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={sponge} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--occ-soft) 85%, #fff)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--occ-soft)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--occ-soft) 78%, #6a3a2a)" }} />
        </linearGradient>
        <radialGradient id={flame} cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset="0.55" stopColor="#ffc857" />
          <stop offset="1" stopColor="#ff7a3d" />
        </radialGradient>
        <linearGradient id={plate} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e8dcd4" />
        </linearGradient>
      </defs>

      <ellipse cx="100" cy="180" rx="84" ry="12" fill={`url(#${plate})`} />
      <ellipse cx="100" cy="183" rx="70" ry="6" fill="#1c0a18" opacity="0.08" />

      {/* Bottom tier */}
      <rect x="34" y="122" width="132" height="56" rx="10" fill={`url(#${sponge})`} />
      <path
        d="M34 132c0-6 4-10 10-10h112c6 0 10 4 10 10v6c-4 6-9 6-12 0-3 8-10 8-13 0-3 9-11 9-14 0-3 7-10 7-13 0-3 9-11 9-14 0-3 7-10 7-13 0-3 8-11 8-14 0-3 7-9 7-13 0-3 6-8 6-12 0Z"
        style={{ fill: box(92, "#fff") }}
      />
      {/* Top tier */}
      <rect x="56" y="84" width="88" height="44" rx="9" fill={`url(#${sponge})`} />
      <path
        d="M56 93c0-5 4-9 9-9h70c5 0 9 4 9 9v5c-3 5-8 5-10 0-3 7-9 7-12 0-3 6-8 6-11 0-3 8-10 8-12 0-3 6-8 6-11 0-3 7-9 7-12 0-2 5-8 5-10 0Z"
        style={{ fill: "var(--occ-paper)" }}
      />
      {/* Sprinkles */}
      {SPRINKLES.map(([x, y, r]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="7"
          height="2.6"
          rx="1.3"
          transform={`rotate(${r} ${x} ${y})`}
          style={{ fill: r > 0 ? "var(--occ-ribbon)" : box(80, "#fff") }}
        />
      ))}

      {/* Candles */}
      {Array.from({ length: count }, (_, i) => {
        const x = count === 1 ? 100 : 68 + i * spacing;
        const out = extinguished.includes(i);
        return (
          <g key={i} data-candle={i}>
            <rect x={x - 3.5} y="58" width="7" height="28" rx="2" fill="#fffdf8" />
            <path d={`M${x - 3.5} 64l7-3M${x - 3.5} 72l7-3M${x - 3.5} 80l7-3`} stroke="var(--occ-box)" strokeWidth="2" />
            <path d={`M${x} 58v-4`} stroke="#3a2a2a" strokeWidth="1.4" strokeLinecap="round" />
            {out ? (
              <path
                d={`M${x} 52c-3-4 3-6 0-10s3-6 1-9`}
                fill="none"
                stroke="#b9a9a9"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.7"
              />
            ) : (
              <g style={{ transformOrigin: `${x}px 54px`, animationDelay: `${i * -0.37}s` }} className="motion-safe:animate-flicker">
                <ellipse cx={x} cy="44" rx="9" ry="12" fill="#ffc857" opacity="0.25" />
                <path d={`M${x} 32c5 6 6.5 10 6.5 13a6.5 6.5 0 0 1-13 0c0-3 1.5-7 6.5-13Z`} fill={`url(#${flame})`} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
