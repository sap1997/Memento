import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPaise } from "@/lib/format";
import { PACKAGES, type GiftPackage } from "@/lib/packages";

interface PackageDetailsProps {
  pkg: GiftPackage;
  /** "feature" renders the highlighted (dark) treatment. */
  tone?: "default" | "feature";
  /** "row" places price and features side by side from the `sm` breakpoint. */
  layout?: "stacked" | "row";
  headingLevel?: "h3" | "p";
}

export function PackageDetails({ pkg, tone = "default", layout = "stacked", headingLevel = "h3" }: PackageDetailsProps) {
  const feature = tone === "feature";
  const row = layout === "row";
  const Heading = headingLevel;

  return (
    <div className={cn(row && "sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8")}>
      <div>
        <div className="flex items-center justify-between gap-3">
          <Heading className={cn("font-display text-2xl", feature ? "text-ivory-50" : "text-plum-900")}>
            {pkg.name}
          </Heading>
          {pkg.recommended ? (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap",
                feature ? "bg-coral-300 text-plum-950" : "bg-coral-700 text-white",
              )}
            >
              Most loved
            </span>
          ) : null}
        </div>
        <p className={cn("mt-1 text-[0.9375rem]", feature ? "text-plum-200" : "text-ink-muted")}>{pkg.tagline}</p>

        <p className={cn("mt-6 flex items-baseline gap-2", row && "sm:mt-5")}>
          <span
            className={cn(
              "font-display text-[3.25rem] leading-none font-medium tracking-[-0.03em]",
              feature ? "text-ivory-50" : "text-plum-900",
            )}
          >
            {formatPaise(pkg.pricePaise)}
          </span>
          <span className={cn("text-sm font-semibold", feature ? "text-plum-200" : "text-ink-muted")}>one-time</span>
        </p>
      </div>

      <div className={cn("my-6 h-px", feature ? "bg-white/12" : "bg-line", row && "sm:hidden")} />

      <div className={cn(row && "sm:border-l sm:border-line sm:pl-8")}>
        {pkg.includesTier ? (
          <p className={cn("mb-3 text-sm font-bold", feature ? "text-gold-200" : "text-plum-800")}>
            Everything in {PACKAGES[pkg.includesTier].name}, plus:
          </p>
        ) : null}
        <ul className="space-y-2.5">
          {pkg.features.map((feat) => (
            <li key={feat} className="flex gap-2.5 text-[0.9375rem] leading-snug">
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                  feature ? "bg-coral-300/25 text-coral-300" : "bg-blush-100 text-coral-700",
                )}
              >
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className={feature ? "text-ivory-100" : "text-ink"}>{feat}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
