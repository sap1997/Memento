import { Check } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { cn } from "@/lib/cn";
import type { Occasion } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";

interface OccasionTileVisualProps {
  occasion: Occasion;
  selected?: boolean;
  className?: string;
}

/**
 * The visual body of an occasion tile. Interactivity (link or radio) is
 * provided by the wrapper; hover/focus states key off the `group` class there.
 */
export function OccasionTileVisual({ occasion, selected = false, className }: OccasionTileVisualProps) {
  return (
    <div
      style={themeStyle(occasion.theme)}
      className={cn(
        "occasion-surface relative isolate flex h-full min-h-[10.5rem] flex-col overflow-hidden rounded-card p-4 sm:min-h-[11.5rem] sm:p-5",
        "ring-1 ring-black/5 transition-[transform,box-shadow] duration-500 ease-(--ease-soft)",
        "group-hover:-translate-y-1 group-hover:shadow-lift group-active:scale-[0.98]",
        selected && "-translate-y-1 shadow-lift ring-2 ring-(--occ-accent)",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-10 -right-10 -z-10 size-32 rounded-full bg-[radial-gradient(circle,var(--occ-glow),transparent_70%)] opacity-50 transition-opacity duration-500 group-hover:opacity-90"
      />
      <span
        className={cn(
          "grid size-12 place-items-center rounded-2xl bg-(--occ-surface) text-(--occ-accent) shadow-[0_6px_14px_-8px_var(--occ-accent)]",
          "transition-transform duration-500 ease-(--ease-spring) group-hover:-rotate-6 group-hover:scale-110",
          "[--icon-fill:color-mix(in_oklab,var(--occ-box)_28%,transparent)] [--icon-paper:var(--occ-surface)]",
        )}
      >
        <OccasionIcon occasion={occasion.id} className="size-7" />
      </span>

      <span className="mt-6 sm:mt-8">
        <span className="block font-display text-[1.1875rem] leading-tight font-medium text-(--occ-ink) sm:text-xl">
          {occasion.name}
        </span>
        <span className="mt-1 block text-[0.8125rem] leading-snug text-(--occ-muted)">{occasion.blurb}</span>
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "absolute top-4 right-4 grid size-6 place-items-center rounded-full transition-all duration-300",
          selected
            ? "scale-100 bg-(--occ-accent) text-(--occ-accent-ink) opacity-100"
            : "scale-75 text-(--occ-accent) opacity-0 group-hover:scale-100 group-hover:opacity-100",
        )}
      >
        {selected ? <Check className="size-3.5" strokeWidth={3} /> : <Sparkle className="size-3.5" />}
      </span>
    </div>
  );
}
