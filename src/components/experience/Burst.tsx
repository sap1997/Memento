"use client";

import { m, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { seededRandom } from "@/lib/random";

interface BurstProps {
  kind: "confetti" | "hearts" | "mixed";
  /** Change the seed to replay a fresh burst. */
  seed: number;
  count?: number;
}

const COLORS = ["var(--occ-box)", "var(--occ-ribbon)", "var(--occ-accent)", "var(--occ-glow)", "#ffffff"];

/** A one-shot celebratory burst from the centre of the screen. Skipped entirely for reduced motion. */
export function Burst({ kind, seed, count = 42 }: BurstProps) {
  const reduce = useReducedMotion();
  const pieces = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({ length: count }, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const distance = 110 + rand() * 260;
      const heart = kind === "hearts" || (kind === "mixed" && i % 3 === 0);
      return {
        id: i,
        heart,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance * 0.8 - 90,
        rotate: rand() * 600 - 300,
        delay: rand() * 0.18,
        size: heart ? 14 + rand() * 14 : 7 + rand() * 7,
        color: COLORS[i % COLORS.length]!,
      };
    });
  }, [seed, count, kind]);

  if (reduce) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute top-1/2 left-1/2">
        {pieces.map((p) => (
          <m.span
            key={`${seed}-${p.id}`}
            className="absolute block"
            style={{ width: p.size, height: p.heart ? p.size : p.size * 0.45, color: p.color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
            animate={{ x: p.x, y: [0, p.y, p.y + 220], opacity: [1, 1, 0], scale: 1, rotate: p.rotate }}
            transition={{ duration: 2, delay: p.delay, ease: "easeOut", times: [0, 0.45, 1] }}
          >
            {p.heart ? (
              <svg viewBox="0 0 24 24" className="size-full" fill="currentColor">
                <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.8 1.3 5.3 3.2 1.5-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21Z" />
              </svg>
            ) : (
              <span className="block size-full rounded-[2px] bg-current" />
            )}
          </m.span>
        ))}
      </div>
    </div>
  );
}
