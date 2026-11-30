import { isOccasionId, type OccasionId } from "./occasions";
import { isPackageId, type PackageId } from "./packages";

export const CREATE_STEPS = ["occasion", "package", "review"] as const;
export type CreateStep = (typeof CREATE_STEPS)[number];

export interface CreateSelection {
  occasion: OccasionId | null;
  package: PackageId | null;
}

type SearchParamValue = string | string[] | undefined;

function first(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Parses untrusted query params into a valid selection, dropping unknown values. */
export function parseCreateParams(params: Record<string, SearchParamValue>): CreateSelection {
  const occasion = first(params.occasion);
  const pkg = first(params.package);
  return {
    occasion: isOccasionId(occasion) ? occasion : null,
    package: isPackageId(pkg) ? pkg : null,
  };
}

/** The first step the sender still needs to complete. */
export function initialStep(selection: CreateSelection): CreateStep {
  if (!selection.occasion) return "occasion";
  return "package";
}

export function canAdvance(step: CreateStep, selection: CreateSelection): boolean {
  switch (step) {
    case "occasion":
      return selection.occasion !== null;
    case "package":
      return selection.occasion !== null && selection.package !== null;
    case "review":
      return false;
  }
}

export function nextStep(step: CreateStep): CreateStep {
  const index = CREATE_STEPS.indexOf(step);
  return CREATE_STEPS[Math.min(index + 1, CREATE_STEPS.length - 1)] ?? step;
}

export function previousStep(step: CreateStep): CreateStep {
  const index = CREATE_STEPS.indexOf(step);
  return CREATE_STEPS[Math.max(index - 1, 0)] ?? step;
}

export function createHref(selection: Partial<CreateSelection> = {}): string {
  const params = new URLSearchParams();
  if (selection.occasion) params.set("occasion", selection.occasion);
  if (selection.package) params.set("package", selection.package);
  const query = params.toString();
  return query ? `/create?${query}` : "/create";
}
