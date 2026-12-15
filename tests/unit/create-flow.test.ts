import { describe, expect, it } from "vitest";
import {
  CREATE_STEPS,
  canAdvance,
  createHref,
  initialStep,
  nextStep,
  parseCreateParams,
  previousStep,
  stepsFor,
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

describe("package-dependent steps", () => {
  it("only includes photos, music and scheduling when the package offers them", () => {
    expect(stepsFor("mini")).toEqual(["occasion", "package", "style", "details", "preview", "review"]);
    expect(stepsFor("premium")).toEqual([
      "occasion",
      "package",
      "style",
      "details",
      "photos",
      "music",
      "preview",
      "review",
    ]);
    expect(stepsFor("ultimate")).toEqual(CREATE_STEPS);
    expect(stepsFor(null)).toEqual(["occasion", "package", "style", "details", "preview", "review"]);
  });

  it("skips excluded steps in both directions", () => {
    expect(nextStep("details", "mini")).toBe("preview");
    expect(previousStep("preview", "mini")).toBe("details");
    expect(nextStep("photos", "premium")).toBe("music");
    expect(nextStep("music", "premium")).toBe("preview");
    expect(nextStep("photos", "ultimate")).toBe("music");
    expect(nextStep("music", "ultimate")).toBe("schedule");
    expect(previousStep("preview", "ultimate")).toBe("schedule");
  });
});

describe("createHref", () => {
  it("builds clean URLs", () => {
    expect(createHref()).toBe("/create");
    expect(createHref({ occasion: "birthday" })).toBe("/create?occasion=birthday");
    expect(createHref({ occasion: "sorry", package: "mini" })).toBe("/create?occasion=sorry&package=mini");
  });
});
