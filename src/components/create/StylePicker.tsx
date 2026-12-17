"use client";

import { Check } from "lucide-react";
import { Envelope } from "@/components/objects/Envelope";
import { GiftBox } from "@/components/objects/GiftBox";
import { cn } from "@/lib/cn";
import { REVEAL_STYLES, type Occasion, type RevealStyle } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";

interface StylePickerProps {
  occasion: Occasion;
  value: RevealStyle | null;
  onChange: (value: RevealStyle) => void;
  error?: string;
}

const EXTRAS: Record<RevealStyle, string> = {
  gift: "Lid lift · scored music · typed paper note",
  letter: "Wax seal · typed letter · a final question",
};

export function StylePicker({ occasion, value, onChange, error }: StylePickerProps) {
  const order: RevealStyle[] = occasion.defaultReveal === "gift" ? ["gift", "letter"] : ["letter", "gift"];
  return (
    <fieldset aria-describedby={error ? "style-error" : undefined}>
      <legend className="sr-only">Reveal style</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {order.map((style) => {
          const checked = value === style;
          const info = REVEAL_STYLES[style];
          return (
            <label
              key={style}
              className={cn(
                "relative flex cursor-pointer flex-col overflow-hidden rounded-panel bg-white ring-1 ring-line transition-[box-shadow,transform] duration-300 ease-(--ease-soft)",
                "hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.99]",
                "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-plum-600",
                checked && "shadow-lift ring-2 ring-plum-800",
              )}
            >
              <input
                type="radio"
                name="reveal-style"
                value={style}
                checked={checked}
                onChange={() => onChange(style)}
                className="sr-only"
              />
              <div
                style={themeStyle(occasion.theme)}
                className="occasion-surface grid h-44 place-items-center"
                aria-hidden="true"
              >
                {style === "gift" ? <GiftBox className="w-32" /> : <Envelope className="w-40" />}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center justify-between gap-3">
                  <span className="font-display text-xl text-plum-900">{info.name}</span>
                  {style === occasion.defaultReveal ? (
                    <span className="rounded-full bg-blush-100 px-2.5 py-1 text-xs font-bold text-coral-700">
                      Suggested
                    </span>
                  ) : null}
                </p>
                <p className="mt-1.5 text-sm text-ink-muted">{info.description}</p>
                <p className="mt-3 text-xs font-bold tracking-wide text-plum-700 uppercase">{EXTRAS[style]}</p>
                {checked ? (
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-plum-800">
                    <Check className="size-4" strokeWidth={3} aria-hidden="true" /> Selected
                  </span>
                ) : null}
              </div>
            </label>
          );
        })}
      </div>
      {occasion.id === "birthday" ? (
        <p className="mt-4 text-sm text-ink-muted">
          Birthday surprises always include a cake with candles to blow out before the message.
        </p>
      ) : null}
      {error ? (
        <p id="style-error" role="alert" className="mt-3 text-sm font-bold text-coral-700">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
