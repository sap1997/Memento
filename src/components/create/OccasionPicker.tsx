"use client";

import { OccasionTileVisual } from "@/components/occasions/OccasionTileVisual";
import { OCCASION_LIST, type OccasionId } from "@/lib/occasions";

interface OccasionPickerProps {
  value: OccasionId | null;
  onChange: (value: OccasionId) => void;
}

export function OccasionPicker({ value, onChange }: OccasionPickerProps) {
  return (
    <fieldset>
      <legend className="sr-only">Occasion</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {OCCASION_LIST.map((occasion) => {
          const checked = value === occasion.id;
          return (
            <label
              key={occasion.id}
              className="group relative block cursor-pointer rounded-card has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-plum-600"
            >
              <input
                type="radio"
                name="occasion"
                value={occasion.id}
                checked={checked}
                onChange={() => onChange(occasion.id)}
                className="sr-only"
                aria-describedby={`occasion-${occasion.id}-blurb`}
              />
              <OccasionTileVisual occasion={occasion} selected={checked} />
              <span id={`occasion-${occasion.id}-blurb`} className="sr-only">
                {occasion.blurb}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
