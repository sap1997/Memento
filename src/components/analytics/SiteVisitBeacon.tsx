"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Posts a quiet site-visit beacon on client navigations. Skips admin/api paths
 * (server also rejects those). Never blocks the UI.
 */
export function SiteVisitBeacon() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api") ||
      pathname === "/g" ||
      pathname.startsWith("/g/") ||
      pathname === "/s" ||
      pathname.startsWith("/s/")
    ) {
      return;
    }
    if (last.current === pathname) return;
    last.current = pathname;
    try {
      void fetch("/api/site-visit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      // ignore
    }
  }, [pathname]);

  return null;
}
