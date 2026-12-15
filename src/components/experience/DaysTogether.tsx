"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { formatCount } from "@/lib/format";
import { daysSince } from "@/lib/unlock";

interface DaysTogetherProps {
  sinceDate: string;
  label: string;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function DaysTogether({ sinceDate, label }: DaysTogetherProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [target] = useState(() => daysSince(sinceDate, new Date()));
  const [value, setValue] = useState(0);
  const shown = reduce ? target : value;

  useEffect(() => {
    if (!inView || reduce) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, target]);

  const [y, mo, d] = sinceDate.split("-").map(Number);
  const since = dateFormat.format(new Date(Date.UTC(y ?? 2000, (mo ?? 1) - 1, d ?? 1)));

  return (
    <div ref={ref} className="text-center">
      <p className="sr-only">
        {formatCount(target)} days. {label} {since}.
      </p>
      <div aria-hidden="true">
        <p className="font-display text-[clamp(3.5rem,14vw,6rem)] leading-none font-semibold text-(--occ-accent) tabular-nums">
          {formatCount(shown)}
        </p>
        <p className="mt-2 text-lg font-bold">days and counting</p>
        <p className="mt-1 text-sm text-(--occ-muted)">
          {label} {since}
        </p>
      </div>
    </div>
  );
}
