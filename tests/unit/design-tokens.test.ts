import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { AA_NORMAL, contrastRatio } from "@/lib/color";

const css = readFileSync(fileURLToPath(new URL("../../src/app/globals.css", import.meta.url)), "utf8");

function token(name: string): string {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i").exec(css);
  if (!match?.[1]) throw new Error(`Missing colour token --color-${name}`);
  return match[1];
}

describe("brand palette contrast (WCAG AA)", () => {
  const pairs: Array<[string, string]> = [
    ["ink", "ivory-50"],
    ["ink", "ivory-100"],
    ["ink-muted", "ivory-50"],
    ["ink-muted", "ivory-100"],
    ["ink-muted", "blush-50"],
    ["coral-700", "ivory-50"],
    ["coral-700", "blush-50"],
    ["plum-600", "ivory-50"],
    ["ivory-50", "plum-800"],
    ["ivory-50", "plum-900"],
    ["plum-200", "plum-900"],
    ["gold-200", "plum-900"],
  ];

  for (const [fg, bg] of pairs) {
    it(`${fg} on ${bg}`, () => {
      expect(contrastRatio(token(fg), token(bg))).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }
});
