import { describe, expect, it } from "vitest";
import { formatCount, formatPaise } from "@/lib/format";
import { PACKAGE_LIST, PACKAGES, allFeatures, isPackageId } from "@/lib/packages";

describe("packages", () => {
  it("uses the server-authoritative prices in paise", () => {
    expect(PACKAGES.mini.pricePaise).toBe(4900);
    expect(PACKAGES.premium.pricePaise).toBe(9900);
    expect(PACKAGES.ultimate.pricePaise).toBe(19900);
  });

  it("highlights exactly one package: Premium", () => {
    expect(PACKAGE_LIST.filter((p) => p.recommended).map((p) => p.id)).toEqual(["premium"]);
  });

  it("enforces increasing capabilities per tier", () => {
    expect(PACKAGES.mini.limits.maxPhotos).toBe(0);
    expect(PACKAGES.premium.limits.maxPhotos).toBe(1);
    expect(PACKAGES.ultimate.limits.maxPhotos).toBe(5);
    expect(PACKAGES.mini.limits.daysTogetherCounter).toBe(false);
    expect(PACKAGES.premium.limits.daysTogetherCounter).toBe(true);
    expect(PACKAGES.premium.limits.scheduledUnlock).toBe(false);
    expect(PACKAGES.ultimate.limits.scheduledUnlock).toBe(true);
    expect(PACKAGES.ultimate.limits.finaleAnimation).toBe(true);
    expect(PACKAGES.mini.limits.ambientMusic).toBe(false);
    expect(PACKAGES.premium.limits.ambientMusic).toBe(true);
    expect(PACKAGES.premium.limits.customMusic).toBe(false);
    expect(PACKAGES.ultimate.limits.customMusic).toBe(true);
  });

  it("accumulates features from lower tiers", () => {
    expect(allFeatures("mini")).toEqual(PACKAGES.mini.features);
    expect(allFeatures("premium")).toEqual([...PACKAGES.mini.features, ...PACKAGES.premium.features]);
    expect(allFeatures("ultimate")).toHaveLength(
      PACKAGES.mini.features.length + PACKAGES.premium.features.length + PACKAGES.ultimate.features.length,
    );
  });

  it("guards package ids", () => {
    expect(isPackageId("premium")).toBe(true);
    expect(isPackageId("gold")).toBe(false);
    expect(isPackageId(9900)).toBe(false);
  });
});

describe("formatting", () => {
  it("formats paise as whole rupees", () => {
    expect(formatPaise(4900)).toBe("₹49");
    expect(formatPaise(9900)).toBe("₹99");
    expect(formatPaise(19900)).toBe("₹199");
  });

  it("rejects invalid paise amounts", () => {
    expect(() => formatPaise(-1)).toThrow(RangeError);
    expect(() => formatPaise(10.5)).toThrow(RangeError);
  });

  it("uses Indian digit grouping", () => {
    expect(formatCount(123456)).toBe("1,23,456");
  });
});
