import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PolaroidProps {
  /** The photo content — an <img> for real gifts, an illustration for mocks. */
  children: ReactNode;
  caption?: string;
  className?: string;
  rotate?: number;
  tape?: boolean;
}

export function Polaroid({ children, caption, className, rotate = -3, tape = true }: PolaroidProps) {
  return (
    <figure
      className={cn(
        "relative bg-[#fdfbf7] p-[6%] pb-[4%] shadow-object",
        "before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgb(255_255_255/0.6),transparent_40%,rgb(0_0_0/0.04))]",
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {tape ? (
        <span
          aria-hidden="true"
          className="absolute -top-[5%] left-1/2 h-[11%] w-[38%] -translate-x-1/2 rotate-[-4deg] bg-[color-mix(in_oklab,var(--occ-soft)_70%,#fff)] opacity-80 shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
        />
      ) : null}
      <div className="relative aspect-square overflow-hidden bg-plum-100 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]">
        {children}
      </div>
      {caption ? (
        <figcaption className="pt-[6%] pb-[2%] text-center font-display leading-none text-[#3a2a33] italic">
          {caption}
        </figcaption>
      ) : (
        <div className="h-[14%]" />
      )}
    </figure>
  );
}
