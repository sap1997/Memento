"use client";

import { CalendarClock, Zap } from "lucide-react";
import { useState } from "react";
import type { BuilderErrors, BuilderState } from "@/lib/builder";
import { cn } from "@/lib/cn";
import { UNLOCK_LIMITS } from "@/lib/retention";
import { isoToLocalInput, localInputToIso } from "@/lib/unlock";
import { fieldId } from "./DetailsForm";

interface ScheduleStepProps {
  state: BuilderState;
  errors: BuilderErrors;
  onChange: (patch: Partial<BuilderState>) => void;
}

const OPTIONS = [
  { id: "now", icon: Zap, title: "As soon as they open the link", text: "The surprise is ready right away." },
  { id: "later", icon: CalendarClock, title: "At a moment I choose", text: "Midnight on their birthday? A countdown until then." },
] as const;

export function ScheduleStep({ state, errors, onChange }: ScheduleStepProps) {
  const [now] = useState(() => Date.now());
  const min = isoToLocalInput(new Date(now + (UNLOCK_LIMITS.minLeadMinutes + 1) * 60_000).toISOString());
  const max = isoToLocalInput(new Date(now + UNLOCK_LIMITS.maxDays * 86_400_000).toISOString());
  const iso = localInputToIso(state.unlockAt);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const error = errors.unlockAt;

  return (
    <div className="grid gap-5">
      <fieldset>
        <legend className="sr-only">When should it unlock?</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {OPTIONS.map(({ id, icon: Icon, title, text }) => {
            const checked = state.scheduleMode === id;
            return (
              <label
                key={id}
                className={cn(
                  "flex cursor-pointer gap-4 rounded-panel bg-white p-5 ring-1 ring-line transition-shadow",
                  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-plum-600",
                  checked && "shadow-lift ring-2 ring-plum-800",
                )}
              >
                <input
                  type="radio"
                  name="schedule"
                  value={id}
                  checked={checked}
                  onChange={() => onChange({ scheduleMode: id })}
                  className="sr-only"
                />
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush-100 text-coral-700">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-lg text-plum-900">{title}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{text}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {state.scheduleMode === "later" ? (
        <div className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
          <label htmlFor={fieldId("unlockAt")} className="text-[0.9375rem] font-bold text-plum-900">
            Unlock date and time
          </label>
          <input
            id={fieldId("unlockAt")}
            type="datetime-local"
            value={state.unlockAt}
            min={min}
            max={max}
            onChange={(e) => onChange({ unlockAt: e.target.value })}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${fieldId("unlockAt")}-error` : `${fieldId("unlockAt")}-hint`}
            className={cn(
              "mt-2 block h-13 w-full max-w-sm rounded-2xl border bg-white px-4 text-base text-ink",
              "focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12 focus:outline-none",
              error ? "border-coral-600" : "border-line",
            )}
          />
          {error ? (
            <p id={`${fieldId("unlockAt")}-error`} className="mt-2 text-sm font-bold text-coral-700">
              {error}
            </p>
          ) : (
            <p id={`${fieldId("unlockAt")}-hint`} className="mt-2 text-sm text-ink-muted">
              {iso
                ? `Unlocks ${new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short" }).format(new Date(iso))} (${zone}).`
                : `Your local time (${zone}). Until then, they'll see a countdown — and nothing else.`}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
