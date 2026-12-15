"use client";

import { Wand2 } from "lucide-react";
import type { ReactNode } from "react";
import type { BuilderErrors, BuilderField, BuilderState } from "@/lib/builder";
import { cn } from "@/lib/cn";
import { LIMITS, allowsSinceDate } from "@/lib/gift-schema";
import type { Occasion } from "@/lib/occasions";
import type { GiftPackage } from "@/lib/packages";
import { charLength } from "@/lib/text";

interface DetailsFormProps {
  occasion: Occasion;
  pkg: GiftPackage;
  state: BuilderState;
  errors: BuilderErrors;
  onChange: (patch: Partial<BuilderState>) => void;
  onSubmit: () => void;
}

export const fieldId = (name: BuilderField) => `field-${name}`;

const inputClasses = (invalid: boolean) =>
  cn(
    "mt-2 block w-full rounded-2xl border bg-white px-4 text-base text-ink shadow-[inset_0_1px_2px_rgb(42_26_36/0.04)] transition-[border-color,box-shadow] placeholder:text-ink-subtle",
    "focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12 focus:outline-none",
    invalid ? "border-coral-600" : "border-line",
  );

function Field({
  name,
  label,
  hint,
  error,
  children,
  aside,
}: {
  name: BuilderField;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={fieldId(name)} className="text-[0.9375rem] font-bold text-plum-900">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${fieldId(name)}-error`} className="mt-2 text-sm font-bold text-coral-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId(name)}-hint`} className="mt-2 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (name: BuilderField, error?: string, hint?: boolean) =>
  error ? `${fieldId(name)}-error` : hint ? `${fieldId(name)}-hint` : undefined;

export function DetailsForm({ occasion, pkg, state, errors, onChange, onSubmit }: DetailsFormProps) {
  const messageLength = charLength(state.message);
  const isLetter = state.revealStyle === "letter";
  const sinceAllowed = allowsSinceDate(occasion.id, pkg.id);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="grid gap-6 rounded-panel bg-white p-5 ring-1 ring-line sm:p-7"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="recipientName" label="Their name" error={errors.recipientName}>
          <input
            id={fieldId("recipientName")}
            value={state.recipientName}
            onChange={(e) => onChange({ recipientName: e.target.value })}
            maxLength={LIMITS.name + 10}
            autoComplete="off"
            placeholder="Riya"
            aria-invalid={Boolean(errors.recipientName)}
            aria-describedby={describedBy("recipientName", errors.recipientName)}
            className={cn(inputClasses(Boolean(errors.recipientName)), "h-13")}
          />
        </Field>
        <Field name="senderName" label="Your name" error={errors.senderName}>
          <input
            id={fieldId("senderName")}
            value={state.senderName}
            onChange={(e) => onChange({ senderName: e.target.value })}
            maxLength={LIMITS.name + 10}
            autoComplete="given-name"
            placeholder="Arjun"
            aria-invalid={Boolean(errors.senderName)}
            aria-describedby={describedBy("senderName", errors.senderName)}
            className={cn(inputClasses(Boolean(errors.senderName)), "h-13")}
          />
        </Field>
      </div>

      <Field
        name="message"
        label="Your message"
        error={errors.message}
        aside={
          <span
            className={cn("text-sm tabular-nums", messageLength > LIMITS.message ? "font-bold text-coral-700" : "text-ink-muted")}
            aria-live="polite"
          >
            {messageLength}/{LIMITS.message}
            <span className="sr-only"> characters</span>
          </span>
        }
      >
        <textarea
          id={fieldId("message")}
          value={state.message}
          onChange={(e) => onChange({ message: e.target.value })}
          rows={6}
          placeholder={occasion.defaultMessage}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message", errors.message)}
          className={cn(inputClasses(Boolean(errors.message)), "min-h-40 resize-y py-3.5 leading-relaxed")}
        />
        {!state.message.trim() ? (
          <button
            type="button"
            onClick={() => onChange({ message: occasion.defaultMessage })}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-bold text-coral-700 hover:underline"
          >
            <Wand2 className="size-4" aria-hidden="true" />
            Start from our suggestion
          </button>
        ) : null}
      </Field>

      {isLetter ? (
        <Field
          name="finalQuestion"
          label="Final question (optional)"
          error={errors.finalQuestion}
          hint="They'll answer with a tap at the end of the letter. Leave empty to skip."
        >
          <input
            id={fieldId("finalQuestion")}
            value={state.finalQuestion}
            onChange={(e) => onChange({ finalQuestion: e.target.value })}
            maxLength={LIMITS.finalQuestion + 10}
            autoComplete="off"
            placeholder={occasion.finalQuestion}
            aria-invalid={Boolean(errors.finalQuestion)}
            aria-describedby={describedBy("finalQuestion", errors.finalQuestion, true)}
            className={cn(inputClasses(Boolean(errors.finalQuestion)), "h-13")}
          />
        </Field>
      ) : null}

      {occasion.asksSinceDate ? (
        sinceAllowed ? (
          <Field
            name="sinceDate"
            label={`${occasion.sinceLabel ?? "Together since"} (optional)`}
            error={errors.sinceDate}
            hint="We'll show a days-together counter."
          >
            <input
              id={fieldId("sinceDate")}
              type="date"
              value={state.sinceDate}
              max={today}
              min="1900-01-01"
              onChange={(e) => onChange({ sinceDate: e.target.value })}
              aria-invalid={Boolean(errors.sinceDate)}
              aria-describedby={describedBy("sinceDate", errors.sinceDate, true)}
              className={cn(inputClasses(Boolean(errors.sinceDate)), "h-13 sm:max-w-xs")}
            />
          </Field>
        ) : (
          <p className="rounded-2xl bg-ivory-100 px-4 py-3 text-sm text-ink-muted">
            The days-together counter is included with Premium and Ultimate.
          </p>
        )
      ) : null}
    </form>
  );
}
