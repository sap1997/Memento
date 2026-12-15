import { describe, expect, it } from "vitest";
import { countdownParts, daysSince, isLocked, isoToLocalInput, localInputToIso } from "@/lib/unlock";

const NOW = new Date("2026-11-30T12:00:00.000Z");

describe("isLocked", () => {
  it("is unlocked without a schedule", () => {
    expect(isLocked(null, NOW)).toBe(false);
  });

  it("is locked until the exact unlock time", () => {
    expect(isLocked("2026-11-30T12:00:01.000Z", NOW)).toBe(true);
    expect(isLocked("2026-11-30T12:00:00.000Z", NOW)).toBe(false);
    expect(isLocked("2026-11-29T00:00:00.000Z", NOW)).toBe(false);
  });

  it("compares instants regardless of offset", () => {
    expect(isLocked("2026-11-30T17:31:00+05:30", NOW)).toBe(true);
    expect(isLocked("2026-11-30T17:29:00+05:30", NOW)).toBe(false);
  });
});

describe("countdownParts", () => {
  it("splits remaining time", () => {
    expect(countdownParts(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000 + 999)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      done: false,
    });
  });

  it("is done at or below zero", () => {
    expect(countdownParts(0).done).toBe(true);
    expect(countdownParts(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
});

describe("datetime-local conversion", () => {
  it("round-trips in the local zone", () => {
    const iso = localInputToIso("2027-02-14T09:30");
    expect(iso).not.toBeNull();
    expect(isoToLocalInput(iso!)).toBe("2027-02-14T09:30");
  });

  it("rejects malformed input", () => {
    expect(localInputToIso("")).toBeNull();
    expect(localInputToIso("2027-02-14")).toBeNull();
    expect(localInputToIso("2027-13-45T99:99")).toBeNull();
  });
});

describe("daysSince", () => {
  it("counts whole UTC days", () => {
    expect(daysSince("2026-11-30", NOW)).toBe(0);
    expect(daysSince("2026-11-29", NOW)).toBe(1);
    expect(daysSince("2025-11-30", NOW)).toBe(365);
  });

  it("never goes negative and tolerates bad input", () => {
    expect(daysSince("2027-01-01", NOW)).toBe(0);
    expect(daysSince("nope", NOW)).toBe(0);
  });
});
