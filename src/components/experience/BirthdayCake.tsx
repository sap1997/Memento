"use client";

import { useEffect, useState } from "react";
import { Cake } from "@/components/objects/Cake";

const CANDLES = 4;
/** Candle x positions in the cake's 200-unit viewBox (see Cake). */
const candleX = (i: number) => 68 + (i * 64) / (CANDLES - 1);

interface BirthdayCakeProps {
  onComplete: () => void;
}

/** Tap (or press) each candle to blow it out. All out → celebration. */
export function BirthdayCake({ onComplete }: BirthdayCakeProps) {
  const [out, setOut] = useState<number[]>([]);
  const remaining = CANDLES - out.length;

  useEffect(() => {
    if (remaining > 0) return;
    const timer = window.setTimeout(onComplete, 700);
    return () => window.clearTimeout(timer);
  }, [remaining, onComplete]);

  const blow = (i: number) => setOut((list) => (list.includes(i) ? list : [...list, i]));

  return (
    <div className="flex flex-col items-center">
      <div className="relative aspect-square w-[min(80vw,21rem)]">
        <Cake candles={CANDLES} extinguished={out} className="size-full drop-shadow-[0_24px_30px_rgb(28_10_24/0.18)]" />
        {Array.from({ length: CANDLES }, (_, i) => {
          const isOut = out.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => blow(i)}
              disabled={isOut}
              aria-label={`Blow out candle ${i + 1} of ${CANDLES}`}
              className="absolute top-[13%] h-[18%] w-[10%] -translate-x-1/2 rounded-full transition-colors hover:bg-white/15 focus-visible:bg-white/20 disabled:cursor-default"
              style={{ left: `${(candleX(i) / 200) * 100}%` }}
            />
          );
        })}
      </div>
      <p className="mt-4 text-sm font-bold text-(--occ-muted)" aria-live="polite">
        {remaining === 0
          ? "Wish made!"
          : remaining === CANDLES
            ? "Tap each candle to blow it out"
            : `${remaining} candle${remaining === 1 ? "" : "s"} left`}
      </p>
      {remaining > 0 ? (
        <button
          type="button"
          onClick={() => setOut(Array.from({ length: CANDLES }, (_, i) => i))}
          className="mt-2 text-sm font-bold underline decoration-dotted underline-offset-4 opacity-80 hover:opacity-100"
        >
          Blow them all out
        </button>
      ) : null}
    </div>
  );
}
