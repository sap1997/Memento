"use client";

import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import type { CreateStep } from "@/lib/create-flow";

const LABELS: Record<CreateStep, string> = {
  occasion: "Occasion",
  package: "Package",
  style: "Reveal",
  details: "Message",
  photos: "Photos",
  music: "Music",
  schedule: "Unlock",
  preview: "Preview",
  review: "Review",
};

interface FlowStepperProps {
  steps: readonly CreateStep[];
  current: CreateStep;
  /** Steps the sender may jump to. */
  reachable: readonly CreateStep[];
  onSelect: (step: CreateStep) => void;
}

export function FlowStepper({ steps, current, reachable, onSelect }: FlowStepperProps) {
  const currentIndex = steps.indexOf(current);
  const activeRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const node = activeRef.current;
    const list = node?.parentElement;
    if (!node || !list) return;
    list.scrollTo({ left: node.offsetLeft - list.clientWidth / 2 + node.clientWidth / 2, behavior: "smooth" });
  }, [current]);

  return (
    <nav aria-label="Progress">
      <ol className="no-scrollbar relative -mx-5 flex items-center gap-1.5 overflow-x-auto px-5 py-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        {steps.map((step, index) => {
          const done = index < currentIndex;
          const active = step === current;
          const canGo = !active && reachable.includes(step);
          const content = (
            <>
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full text-xs font-bold transition-colors",
                  active && "bg-plum-800 text-ivory-50",
                  done && "bg-coral-700 text-white",
                  !active && !done && "bg-white text-ink-muted ring-1 ring-line",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
              </span>
              <span className={cn("text-sm font-bold whitespace-nowrap", active ? "text-plum-900" : "text-ink-muted")}>
                {LABELS[step]}
                {done ? <span className="sr-only"> (completed)</span> : null}
              </span>
            </>
          );

          return (
            <li key={step} ref={active ? activeRef : undefined} className="flex shrink-0 items-center gap-1.5">
              {canGo ? (
                <button
                  type="button"
                  onClick={() => onSelect(step)}
                  className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-plum-800/6"
                >
                  {content}
                </button>
              ) : (
                <span
                  className={cn("flex items-center gap-2 rounded-full py-1 pr-2 pl-1", active && "bg-white shadow-soft")}
                  aria-current={active ? "step" : undefined}
                >
                  {content}
                </span>
              )}
              {index < steps.length - 1 ? (
                <span aria-hidden="true" className={cn("h-px w-4 sm:w-6", done ? "bg-coral-700" : "bg-line")} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
