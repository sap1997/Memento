import { PackageDetails } from "@/components/packages/PackageDetails";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/cn";
import { createHref } from "@/lib/create-flow";
import { PACKAGE_LIST } from "@/lib/packages";

export function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          id="pricing-title"
          eyebrow="Pricing"
          title="One surprise, one simple price"
          description="Pay once per surprise. No subscriptions, no hidden fees — and they never need an account to open it."
        />

        <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3 lg:gap-6">
          {PACKAGE_LIST.map((pkg) => {
            const feature = pkg.recommended;
            return (
              <article
                key={pkg.id}
                aria-label={`${pkg.name} package`}
                className={cn(
                  "reveal relative flex flex-col rounded-panel p-7 sm:p-8",
                  feature
                    ? "grain overflow-hidden bg-plum-900 text-ivory-50 shadow-lift lg:-my-4 lg:py-12"
                    : "bg-white ring-1 ring-line",
                )}
              >
                {feature ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-24 -right-20 -z-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-coral-500)_55%,transparent),transparent_70%)]"
                  />
                ) : null}
                <div className="flex-1">
                  <PackageDetails pkg={pkg} tone={feature ? "feature" : "default"} />
                </div>
                <ButtonLink
                  href={createHref({ package: pkg.id })}
                  variant={feature ? "light" : "secondary"}
                  size="lg"
                  className="mt-8 w-full"
                >
                  Choose {pkg.name}
                  <ButtonArrow />
                </ButtonLink>
              </article>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-ink-muted">
          Prices in Indian Rupees. Secure checkout — UPI, cards and netbanking.
        </p>
      </Container>
    </section>
  );
}
