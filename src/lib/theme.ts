import type { CSSProperties } from "react";
import type { OccasionTheme } from "./occasions";

type ThemeVariables = CSSProperties & Record<`--occ-${string}`, string>;

/**
 * Maps an occasion theme to the --occ-* custom properties consumed by
 * components and the `occasion-surface` utility. Apply on any wrapper element
 * to re-theme everything inside it.
 */
export function themeStyle(theme: OccasionTheme): ThemeVariables {
  return {
    "--occ-bg": theme.bg,
    "--occ-bg-end": theme.bgEnd,
    "--occ-surface": theme.surface,
    "--occ-ink": theme.ink,
    "--occ-muted": theme.muted,
    "--occ-accent": theme.accent,
    "--occ-accent-ink": theme.accentInk,
    "--occ-soft": theme.soft,
    "--occ-glow": theme.glow,
    "--occ-box": theme.box,
    "--occ-ribbon": theme.ribbon,
    "--occ-paper": theme.paper,
    "--occ-paper-ink": theme.paperInk ?? theme.ink,
    colorScheme: theme.scheme,
  };
}
