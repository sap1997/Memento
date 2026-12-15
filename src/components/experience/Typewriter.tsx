"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";

interface TypewriterProps {
  text: string;
  /** Typing starts when true. */
  play: boolean;
  className?: string;
  onDone?: () => void;
}

const TICK_MS = 30;
const MAX_DURATION_MS = 6000;

/**
 * Types plain text out character by character. The full text is always
 * available to screen readers, and the layout never shifts while typing.
 */
export function Typewriter({ text, play, className, onDone }: TypewriterProps) {
  const reduce = useReducedMotion();
  const chars = useMemo(() => [...text], [text]);
  const [count, setCount] = useState(0);
  const [skipped, setSkipped] = useState(false);

  const instant = reduce === true || skipped;
  const shown = instant ? chars.length : count;
  const done = shown >= chars.length;

  useEffect(() => {
    if (!play || instant) return;
    const step = Math.max(1, Math.ceil(chars.length / (MAX_DURATION_MS / TICK_MS)));
    const timer = window.setInterval(() => {
      setCount((c) => {
        const next = Math.min(chars.length, c + step);
        if (next >= chars.length) window.clearInterval(timer);
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [play, instant, chars.length]);

  useEffect(() => {
    if (done && play) onDone?.();
  }, [done, play, onDone]);

  return (
    <div className={className}>
      <p className="sr-only">{text}</p>
      <div aria-hidden="true" className="grid">
        <p className="invisible col-start-1 row-start-1 whitespace-pre-line">{text}</p>
        <p className="col-start-1 row-start-1 whitespace-pre-line">
          {chars.slice(0, shown).join("")}
          {!done && play ? (
            <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-current motion-safe:animate-flicker" />
          ) : null}
        </p>
      </div>
      {!done && play ? (
        <button
          type="button"
          onClick={() => setSkipped(true)}
          className={cn("mt-4 text-sm font-bold underline decoration-dotted underline-offset-4 opacity-80 hover:opacity-100")}
        >
          Show the whole message
        </button>
      ) : null}
    </div>
  );
}
