/**
 * Optional Google Analytics 4 / GTM hooks for marketing conversion events.
 * Loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID (or GTM ID) is set.
 * Never send gift message text, recipient names or photo URLs.
 */

type MarketingEvent =
  | { name: "organic_landing_view"; landing: string }
  | { name: "builder_start"; occasion?: string; package?: string; source: string }
  | { name: "package_selected"; package: string; occasion?: string }
  | { name: "checkout_started"; package: string }
  | { name: "purchase"; package: string; value: number; currency: "INR" };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function push(event: MarketingEvent) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: event.name, ...event });
  if (typeof window.gtag === "function") {
    const { name, ...params } = event;
    window.gtag("event", name, params);
  }
}

export const marketingAnalytics = {
  landingView(landing: string) {
    push({ name: "organic_landing_view", landing });
  },
  builderStart(input: { occasion?: string; package?: string; source: string }) {
    push({ name: "builder_start", ...input });
  },
  packageSelected(pkg: string, occasion?: string) {
    push({ name: "package_selected", package: pkg, occasion });
  },
  checkoutStarted(pkg: string) {
    push({ name: "checkout_started", package: pkg });
  },
  purchase(pkg: string, valueInr: number) {
    push({ name: "purchase", package: pkg, value: valueInr, currency: "INR" });
  },
};
