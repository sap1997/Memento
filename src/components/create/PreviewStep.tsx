"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { GiftExperience } from "@/components/experience/GiftExperience";
import { LockedGift } from "@/components/experience/LockedGift";
import { cn } from "@/lib/cn";
import type { GiftRenderData } from "@/lib/gift-types";

interface PreviewStepProps {
  gift: GiftRenderData;
  /** ISO unlock time when the gift is scheduled. */
  unlockAt: string | null;
}

/** Renders the exact recipient components inside a phone frame. */
export function PreviewStep({ gift, unlockAt }: PreviewStepProps) {
  const [run, setRun] = useState(0);
  const [view, setView] = useState<"surprise" | "countdown">("surprise");
  // Captured once so the countdown preview doesn't depend on render timing.
  const [now] = useState(() => new Date().toISOString());

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {unlockAt ? (
          <div role="group" aria-label="Preview" className="flex rounded-full bg-white p-1 ring-1 ring-line">
            {(["surprise", "countdown"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "h-9 rounded-full px-4 text-sm font-bold transition-colors",
                  view === v ? "bg-plum-800 text-ivory-50" : "text-plum-800 hover:bg-plum-50",
                )}
              >
                {v === "surprise" ? "The surprise" : "Before unlock"}
              </button>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-plum-800 ring-1 ring-line hover:bg-plum-50"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Replay
        </button>
      </div>

      <div
        role="region"
        aria-label="Live preview"
        className="relative h-[min(74dvh,44rem)] w-full max-w-[24rem] [transform:translateZ(0)] overflow-y-auto overscroll-contain rounded-[2.75rem] border-[10px] border-plum-950 bg-plum-950 shadow-device"
      >
        {view === "countdown" && unlockAt ? (
          <LockedGift unlockAt={unlockAt} serverNow={now} />
        ) : (
          <GiftExperience key={run} gift={gift} mode="preview" />
        )}
      </div>
      <p className="max-w-sm text-center text-sm text-ink-muted">
        This is exactly what {gift.recipientName === "Their name" ? "they" : gift.recipientName} will see. Tap through it
        like they would.
      </p>
    </div>
  );
}
