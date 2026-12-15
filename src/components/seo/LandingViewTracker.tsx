"use client";

import { useEffect } from "react";
import { marketingAnalytics } from "@/lib/client/marketing-analytics";

/** Fires a marketing landing-view event once per mount. No PII. */
export function LandingViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    marketingAnalytics.landingView(slug);
  }, [slug]);
  return null;
}
