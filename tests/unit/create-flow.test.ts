import { describe, expect, it } from "vitest";
import {
  canAdvance,
  createHref,
  initialStep,
  nextStep,
  parseCreateParams,
  previousStep,
} from "@/lib/create-flow";

describe("parseCreateParams", () => {
  it("accepts known values", () => {
    expect(parseCreateParams({ occasion: "birthday", package: "premium" })).toEqual({
      occasion: "birthday",
      package: "premium",
    });
  });

  it("drops unknown or malformed values", () => {
    expect(parseCreateParams({ occasion: "<script>", package: "free" })).toEqual({
      occasion: null,
      package: null,
    });
  });

  it("uses the first value of repeated params", () => {
    expect(parseCreateParams({ occasion: ["sorry", "birthday"] }).occasion).toBe("sorry");
  });
});

describe("step navigation", () => {
  it("starts at the first incomplete step", () => {
    expect(initialStep({ occasion: null, package: "mini" })).toBe("occasion");
    expect(initialStep({ occasion: "proposal", package: null })).toBe("package");
    expect(initialStep({ occasion: "proposal", package: "ultimate" })).toBe("package");
  });

  it("requires a selection before advancing", () => {
    expect(canAdvance("occasion", { occasion: null, package: null })).toBe(false);
    expect(canAdvance("occasion", { occasion: "birthday", package: null })).toBe(true);
    expect(canAdvance("package", { occasion: "birthday", package: null })).toBe(false);
    expect(canAdvance("package", { occasion: "birthday", package: "mini" })).toBe(true);
  });

  it("clamps at the ends", () => {
    expect(previousStep("occasion")).toBe("occasion");
    expect(nextStep("occasion")).toBe("package");
    expect(nextStep("review")).toBe("review");
  });
});

describe("createHref", () => {
  it("builds clean URLs", () => {
    expect(createHref()).toBe("/create");
    expect(createHref({ occasion: "birthday" })).toBe("/create?occasion=birthday");
    expect(createHref({ occasion: "sorry", package: "mini" })).toBe("/create?occasion=sorry&package=mini");
  });
});
