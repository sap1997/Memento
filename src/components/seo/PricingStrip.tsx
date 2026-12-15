import Link from "next/link";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { createHref } from "@/lib/create-flow";
import { formatPaise } from "@/lib/format";
import type { OccasionId } from "@/lib/occasions";
import { PACKAGE_LIST, type PackageId } from "@/lib/packages";

export function PricingStrip({
  occasionId,
  highlight = "premium",
  heading = "Simple one-time pricing",
}: {
  occasionId?: OccasionId | null;
  highlight?: PackageId;
  heading?: string;
}) {
  return (
    <section aria-labelledby="seo-pricing-title" className="mt-16">
      <h2 id="seo-pricing-title" className="font-display text-display-md text-plum-900">
        {heading}
      </h2>
      <p className="mt-3 max-w-2xl text-[1.0625rem] text-ink-muted">
        Pay once. No subscription. Your private link is created only after payment is confirmed.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {PACKAGE_LIST.map((pkg) => {
          const recommended = pkg.id === highlight;
          return (
            <li
              key={pkg.id}
              className={
                recommended
                  ? "rounded-panel bg-plum-900 p-6 text-ivory-50 shadow-lift"
                  : "rounded-panel bg-white p-6 ring-1 ring-line"
              }
            >
              <p className={`text-sm font-bold tracking-wide uppercase ${recommended ? "text-coral-300" : "text-coral-700"}`}>
                {pkg.name}
                {recommended ? " · Popular" : ""}
              </p>
              <p className={`mt-2 font-display text-4xl ${recommended ? "text-white" : "text-plum-900"}`}>
                {formatPaise(pkg.pricePaise)}
              </p>
              <p className={`mt-1 text-sm ${recommended ? "text-plum-200" : "text-ink-muted"}`}>{pkg.tagline}</p>
              <ul className="mt-5 space-y-2">
                {pkg.features.slice(0, 4).map((feature) => (
                  <li key={feature} className={`flex gap-2 text-sm ${recommended ? "text-plum-100" : "text-ink"}`}>
                    <Check className={`mt-0.5 size-4 shrink-0 ${recommended ? "text-coral-300" : "text-coral-700"}`} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <ButtonLink
                href={createHref({ occasion: occasionId ?? undefined, package: pkg.id })}
                variant={recommended ? "light" : "secondary"}
                className="mt-6 w-full justify-center"
              >
                Choose {pkg.name}
              </ButtonLink>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-ink-muted">
        Compare everything on the{" "}
        <Link href="/#pricing" className="font-bold text-coral-700 underline-offset-4 hover:underline">
          pricing section
        </Link>
        .
      </p>
    </section>
  );
}
