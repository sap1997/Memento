import { describe, expect, it } from "vitest";
import { EMPTY_BUILDER, previewData, reviveBuilder, stepErrors, stepForField, toGiftInput, type BuilderState } from "@/lib/builder";
import { OCCASIONS } from "@/lib/occasions";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const filled: BuilderState = {
  ...EMPTY_BUILDER,
  occasion: "anniversary",
  package: "premium",
  revealStyle: "letter",
  senderName: "Arjun",
  recipientName: "Riya",
  message: "Happy anniversary",
  finalQuestion: "Forever?",
  sinceDate: "2020-05-01",
};

describe("toGiftInput", () => {
  it("needs occasion, package and reveal style", () => {
    expect(toGiftInput(EMPTY_BUILDER)).toBeNull();
    expect(toGiftInput({ ...filled, revealStyle: null })).toBeNull();
  });

  it("keeps fields that apply", () => {
    expect(toGiftInput(filled)).toMatchObject({ finalQuestion: "Forever?", sinceDate: "2020-05-01", unlockAt: null });
  });

  it("drops fields the choices don't support", () => {
    const input = toGiftInput({
      ...filled,
      revealStyle: "gift",
      package: "mini",
      scheduleMode: "later",
      unlockAt: "2027-01-01T10:00",
      musicTrackId: "soft-piano",
    });
    expect(input).toMatchObject({ finalQuestion: null, sinceDate: null, unlockAt: null, musicTrackId: null });
  });

  it("keeps curated music on Premium", () => {
    expect(toGiftInput({ ...filled, musicTrackId: "soft-piano" })?.musicTrackId).toBe("soft-piano");
  });

  it("converts a scheduled unlock on Ultimate", () => {
    const input = toGiftInput({ ...filled, package: "ultimate", scheduleMode: "later", unlockAt: "2027-01-01T10:00" });
    expect(input?.unlockAt).toBe(new Date("2027-01-01T10:00").toISOString());
    expect(toGiftInput({ ...filled, package: "ultimate", scheduleMode: "now", unlockAt: "2027-01-01T10:00" })?.unlockAt).toBeNull();
  });
});

describe("stepErrors", () => {
  it("only reports errors for the current step", () => {
    const state = { ...filled, senderName: "", package: "ultimate" as const, scheduleMode: "later" as const, unlockAt: "" };
    expect(stepErrors("details", state, NOW)).toEqual({ senderName: expect.any(String) });
    expect(stepErrors("schedule", state, NOW)).toEqual({ unlockAt: expect.any(String) });
    expect(stepErrors("style", { ...filled, revealStyle: null }, NOW)).toEqual({ revealStyle: expect.any(String) });
    expect(stepErrors("preview", state, NOW)).toEqual({});
  });

  it("applies server rules, like the message limit", () => {
    expect(stepErrors("details", { ...filled, message: "x".repeat(401) }, NOW).message).toMatch(/400/);
    expect(stepErrors("details", filled, NOW)).toEqual({});
  });
});

describe("stepForField", () => {
  it("routes server errors to their step", () => {
    expect(stepForField("message")).toBe("details");
    expect(stepForField("unlockAt")).toBe("schedule");
    expect(stepForField("revealStyle")).toBe("style");
    expect(stepForField("package")).toBe("package");
    expect(stepForField("musicTrackId")).toBe("music");
    expect(stepForField("something")).toBe("details");
  });
});

describe("previewData", () => {
  it("uses placeholders and the occasion's default message", () => {
    const data = previewData({ ...EMPTY_BUILDER, occasion: "birthday", package: "mini" }, []);
    expect(data).toMatchObject({
      senderName: "You",
      recipientName: "Their name",
      message: OCCASIONS.birthday.defaultMessage,
      revealStyle: OCCASIONS.birthday.defaultReveal,
      sinceDate: null,
      music: null,
    });
  });

  it("includes curated music on Premium", () => {
    const data = previewData({ ...filled, musicTrackId: "warm-strings" }, []);
    expect(data?.music).toMatchObject({ kind: "curated", trackId: "warm-strings" });
  });

  it("needs an occasion and package", () => {
    expect(previewData(EMPTY_BUILDER, [])).toBeNull();
  });
});

describe("reviveBuilder", () => {
  it("restores valid state", () => {
    expect(reviveBuilder(JSON.parse(JSON.stringify(filled)))).toEqual(filled);
  });

  it("ignores malformed values", () => {
    expect(reviveBuilder(null)).toBeNull();
    expect(reviveBuilder("x")).toBeNull();
    expect(reviveBuilder({ occasion: "nope", package: 5, revealStyle: "box", senderName: 1, scheduleMode: "soon" })).toEqual(EMPTY_BUILDER);
  });
});
