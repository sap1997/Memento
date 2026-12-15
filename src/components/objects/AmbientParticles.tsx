import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { AmbientEffect } from "@/lib/occasions";
import { seededRandom } from "@/lib/random";

type Motion = "fall" | "rise" | "twinkle" | "wander";
type Shape =
  | "confetti"
  | "streamer"
  | "petal"
  | "leaf"
  | "heart"
  | "bubble"
  | "bokeh"
  | "glow"
  | "sparkle"
  | "snow";

interface EffectConfig {
  motion: Motion;
  shape: Shape;
  colors: readonly string[];
  size: readonly [number, number];
  duration: readonly [number, number];
}

const C = {
  accent: "var(--occ-accent)",
  box: "var(--occ-box)",
  ribbon: "var(--occ-ribbon)",
  glow: "var(--occ-glow)",
  soft: "var(--occ-soft)",
  white: "#ffffff",
};

const EFFECTS: Record<AmbientEffect, EffectConfig> = {
  confetti: { motion: "fall", shape: "confetti", colors: [C.box, C.ribbon, C.accent, C.glow], size: [6, 10], duration: [6, 10] },
  streamers: { motion: "fall", shape: "streamer", colors: [C.ribbon, C.box, C.glow], size: [3, 4], duration: [7, 11] },
  petals: { motion: "fall", shape: "petal", colors: [C.box, C.soft, C.glow], size: [9, 15], duration: [9, 14] },
  leaves: { motion: "fall", shape: "leaf", colors: [C.box, C.glow, C.ribbon], size: [9, 14], duration: [10, 15] },
  hearts: { motion: "rise", shape: "heart", colors: [C.accent, C.box, C.glow], size: [10, 20], duration: [8, 13] },
  bubbles: { motion: "rise", shape: "bubble", colors: [C.box, C.ribbon, C.glow], size: [8, 18], duration: [9, 14] },
  bokeh: { motion: "wander", shape: "bokeh", colors: [C.glow, C.soft, C.box], size: [28, 70], duration: [9, 14] },
  fireflies: { motion: "wander", shape: "glow", colors: [C.ribbon, C.glow], size: [4, 7], duration: [5, 9] },
  stars: { motion: "twinkle", shape: "sparkle", colors: [C.accent, C.ribbon, C.white], size: [6, 14], duration: [2.5, 5] },
  sparkles: { motion: "twinkle", shape: "sparkle", colors: [C.box, C.ribbon, C.glow], size: [8, 16], duration: [3, 5.5] },
  snow: { motion: "fall", shape: "snow", colors: [C.white, C.glow, C.soft], size: [4, 10], duration: [10, 18] },
  champagne: { motion: "rise", shape: "glow", colors: [C.accent, C.ribbon, C.glow, C.white], size: [3, 7], duration: [5, 9] },
};

const HEART = "M12 21s-8.5-5-8.5-11.1A4.7 4.7 0 0 1 12 7.2a4.7 4.7 0 0 1 8.5 2.7C20.5 16 12 21 12 21Z";
const SPARKLE = "M12 0c.6 5.6 3.4 9.2 12 12-8.6 2.8-11.4 6.4-12 12-.6-5.6-3.4-9.2-12-12C8.6 9.2 11.4 5.6 12 0Z";

function shapeStyle(shape: Shape, size: number, color: string): CSSProperties {
  switch (shape) {
    case "confetti":
      return { width: size, height: size * 1.5, background: color, borderRadius: 1.5 };
    case "streamer":
      return { width: size, height: size * 7, background: color, borderRadius: 99 };
    case "petal":
      return { width: size, height: size * 1.25, background: color, borderRadius: "80% 0 80% 0", opacity: 0.85 };
    case "leaf":
      return { width: size, height: size * 1.4, background: color, borderRadius: "0 85% 0 85%", opacity: 0.8 };
    case "bubble":
      return {
        width: size,
        height: size,
        borderRadius: "50%",
        border: `1.5px solid ${color}`,
        background: `radial-gradient(circle at 30% 30%, rgb(255 255 255 / 0.8), transparent 45%)`,
      };
    case "bokeh":
      return {
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        opacity: 0.38,
      };
    case "glow":
      return {
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        boxShadow: `0 0 ${size * 2.5}px ${size * 0.8}px ${color}`,
      };
    case "snow":
      return {
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%, #ffffff, ${color} 55%, transparent 78%)`,
        opacity: 0.85,
        boxShadow: `0 0 ${size * 0.6}px rgb(255 255 255 / 0.35)`,
      };
    case "heart":
    case "sparkle":
      return { width: size, height: size, color };
  }
}

interface AmbientParticlesProps {
  effect: AmbientEffect;
  count?: number;
  seed?: number;
  className?: string;
}

/**
 * Decorative particle field. Positions are seeded so server and client output
 * match. The wrapper is a size container: particles travel in `cqh` units.
 */
export function AmbientParticles({ effect, count = 18, seed = 7, className }: AmbientParticlesProps) {
  const config = EFFECTS[effect];
  const rand = seededRandom(seed);
  const between = ([min, max]: readonly [number, number]) => min + rand() * (max - min);

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", className)}
    >
      {Array.from({ length: count }, (_, i) => {
        const size = between(config.size);
        const duration = between(config.duration);
        const color = config.colors[i % config.colors.length] ?? C.white;
        const style = {
          ...shapeStyle(config.shape, size, color),
          left: `${(between([0, 100]) + i * 3.7) % 100}%`,
          "--y": `${between([4, 92])}cqh`,
          "--drift": `${between([-40, 40])}px`,
          "--spin": `${between([180, 720]) * (rand() > 0.5 ? 1 : -1)}deg`,
          "--peak": `${between([0.55, 0.95])}`,
          top: "var(--y)",
          animationDuration: `${duration}s`,
          animationDelay: `${-between([0, duration])}s`,
        } as CSSProperties;

        return (
          <span key={i} className={`particle particle--${config.motion}`} style={style}>
            {config.shape === "heart" || config.shape === "sparkle" ? (
              <svg viewBox="0 0 24 24" className="block size-full">
                <path d={config.shape === "heart" ? HEART : SPARKLE} fill="currentColor" />
              </svg>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
