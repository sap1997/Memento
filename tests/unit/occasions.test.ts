import { describe, expect, it } from "vitest";
import { AA_LARGE, AA_NORMAL, contrastRatio } from "@/lib/color";
import { OCCASION_IDS, OCCASION_LIST, OCCASIONS, formatHeadline, isOccasionId } from "@/lib/occasions";

describe("occasions catalogue", () => {
  it("defines all twelve occasions in display order", () => {
    expect(OCCASION_LIST.map((o) => o.id)).toEqual([...OCCASION_IDS]);
    expect(OCCASION_LIST).toHaveLength(12);
  });

  it("keys every occasion by its own id", () => {
    for (const id of OCCASION_IDS) expect(OCCASIONS[id].id).toBe(id);
  });

  it("gives every occasion distinct copy, palette and ambient effect", () => {
    const unique = (values: string[]) => new Set(values).size;
    expect(unique(OCCASION_LIST.map((o) => o.headline))).toBe(12);
    expect(unique(OCCASION_LIST.map((o) => o.kicker))).toBe(12);
    expect(unique(OCCASION_LIST.map((o) => o.finalQuestion))).toBe(12);
    expect(unique(OCCASION_LIST.map((o) => o.theme.accent))).toBe(12);
    expect(unique(OCCASION_LIST.map((o) => o.effect))).toBe(12);
  });

  it("includes the recipient token in every headline", () => {
    for (const o of OCCASION_LIST) expect(o.headline).toContain("{recipient}");
  });

  it("only asks for a since-date with a label", () => {
    for (const o of OCCASION_LIST) {
      if (o.asksSinceDate) expect(o.sinceLabel).toBeTruthy();
    }
  });

  it("uses contextual final questions from the brief", () => {
    expect(OCCASIONS.proposal.finalQuestion).toBe("Will you marry me?");
    expect(OCCASIONS.anniversary.finalQuestion).toBe("Would you choose me all over again?");
    expect(OCCASIONS.sorry.finalQuestion).toBe("Can we start again?");
    expect(OCCASIONS["i-love-you"].finalQuestion).toBe("Do you know how special you are to me?");
    expect(OCCASIONS.christmas.finalQuestion).toBe("Shall we make next Christmas even sweeter?");
    expect(OCCASIONS["new-year"].finalQuestion).toBe("Ready to step into this year together?");
  });
});

describe("occasion theme contrast (WCAG AA)", () => {
  for (const o of OCCASION_LIST) {
    describe(o.name, () => {
      const t = o.theme;
      for (const [label, bg] of [
        ["bg", t.bg],
        ["bgEnd", t.bgEnd],
        ["surface", t.surface],
      ] as const) {
        it(`ink on ${label}`, () => expect(contrastRatio(t.ink, bg)).toBeGreaterThanOrEqual(AA_NORMAL));
        it(`muted on ${label}`, () => expect(contrastRatio(t.muted, bg)).toBeGreaterThanOrEqual(AA_NORMAL));
        it(`accent text on ${label}`, () =>
          expect(contrastRatio(t.accent, bg)).toBeGreaterThanOrEqual(AA_NORMAL));
      }
      it("accent-ink on accent", () =>
        expect(contrastRatio(t.accentInk, t.accent)).toBeGreaterThanOrEqual(AA_NORMAL));
      it("paper ink on paper", () =>
        expect(contrastRatio(t.paperInk ?? t.ink, t.paper)).toBeGreaterThanOrEqual(AA_NORMAL));
      it("box is visible against the background", () =>
        expect(contrastRatio(t.box, t.bg)).toBeGreaterThanOrEqual(AA_LARGE - 1.5));
    });
  }
});

describe("helpers", () => {
  it("formats headlines as plain text", () => {
    expect(formatHeadline(OCCASIONS.birthday, "Riya")).toBe("Happy Birthday, Riya");
    expect(formatHeadline(OCCASIONS.birthday, "   ")).toBe("Happy Birthday, you");
    expect(formatHeadline(OCCASIONS.sorry, "<b>x</b>")).toBe("I'm sorry, <b>x</b>");
  });

  it("guards occasion ids", () => {
    expect(isOccasionId("birthday")).toBe(true);
    expect(isOccasionId("Birthday")).toBe(false);
    expect(isOccasionId(undefined)).toBe(false);
    expect(isOccasionId("__proto__")).toBe(false);
  });
});
