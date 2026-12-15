"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GiftBox } from "@/components/objects/GiftBox";
import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { countdownParts } from "@/lib/unlock";

interface LockedGiftProps {
  unlockAt: string;
  serverNow: string;
}

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

/**
 * Shown while a scheduled gift is locked. The server sends only the unlock
 * time, never content. At zero the page re-renders on the server, which decides
 * whether to reveal.
 */
export function LockedGift({ unlockAt, serverNow }: LockedGiftProps) {
  const router = useRouter();
  const target = Date.parse(unlockAt);
  // Measure remaining time against the server clock so a wrong device clock can't skew it.
  const offset = useRef<number | null>(null);
  const [remaining, setRemaining] = useState(() => target - Date.parse(serverNow));
  const refreshed = useRef(false);

  useEffect(() => {
    offset.current ??= Date.parse(serverNow) - Date.now();
    const tick = () => {
      const left = target - (Date.now() + (offset.current ?? 0));
      setRemaining(left);
      if (left <= 0 && !refreshed.current) {
        refreshed.current = true;
        router.refresh();
      }
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [router, serverNow, target]);

  useEffect(() => {
    refreshed.current = false;
  }, [serverNow]);

  const parts = countdownParts(remaining);
  const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short" }).format(new Date(target));

  return (
    <div className="occasion-surface relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-16 text-center">
      <AmbientParticles effect="sparkles" count={14} seed={21} className="-z-10" />
      <div className="max-w-md">
        <GiftBox className="mx-auto w-40 motion-safe:animate-float-slow" />
        <p className="eyebrow mt-8 text-coral-700">Scheduled surprise</p>
        <h1 className="mt-3 font-display text-display-lg text-plum-900">Something special is on its way</h1>
        <p className="mt-3 text-ink-muted">
          This surprise unlocks on <span className="font-bold text-plum-900">{when}</span>.
        </p>

        <div role="timer" aria-label="Time until it unlocks" className="mt-8 grid grid-cols-4 gap-2 sm:gap-3">
          {UNITS.map((unit) => (
            <div key={unit} className="rounded-card bg-white/80 px-1 py-4 shadow-soft ring-1 ring-line">
              <p className="font-display text-3xl font-semibold text-plum-900 tabular-nums sm:text-4xl" suppressHydrationWarning>
                {String(parts[unit]).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs font-bold tracking-wide text-ink-muted uppercase">{unit}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-muted">Keep this page open — it will open by itself when it&rsquo;s time.</p>
      </div>
    </div>
  );
}
