"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { CREATE_STEPS, type CreateStep } from "@/lib/create-flow";

const LABELS: Record<CreateStep, string> = {
  occasion: "Occasion",
  package: "Package",
  review: "Review",
};

interface FlowStepperProps {
  current: CreateStep;
  /** Steps the sender may jump back to. */
  reachable: readonly CreateStep[];
  onSelect: (step: CreateStep) => void;
}

export function FlowStepper({ current, reachable, onSelect }: FlowStepperProps) {
  const currentIndex = CREATE_STEPS.indexOf(current);

  return (
    <nav aria-label="Progress">
      <ol className="flex max-w-md items-center gap-2 sm:gap-3">
        {CREATE_STEPS.map((step, index) => {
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
              <span className={cn("text-sm font-bold", active ? "text-plum-900" : "text-ink-muted")}>
                {LABELS[step]}
                {done ? <span className="sr-only"> (completed)</span> : null}
              </span>
            </>
          );

          return (
            <li key={step} className="flex items-center gap-2 not-last:flex-1 sm:gap-3">
              {canGo ? (
                <button
                  type="button"
                  onClick={() => onSelect(step)}
                  className="flex shrink-0 items-center gap-2 rounded-full py-1 pr-1 transition-opacity hover:opacity-75"
                >
                  {content}
                </button>
              ) : (
                <span className="flex shrink-0 items-center gap-2 py-1 pr-1" aria-current={active ? "step" : undefined}>
                  {content}
                </span>
              )}
              {index < CREATE_STEPS.length - 1 ? (
                <span aria-hidden="true" className={cn("h-px min-w-3 flex-1", done ? "bg-coral-700" : "bg-line")} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
