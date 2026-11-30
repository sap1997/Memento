import { useId } from "react";

/** A per-instance id safe to use inside SVG `url(#…)` references. */
export function useSvgId(): string {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
