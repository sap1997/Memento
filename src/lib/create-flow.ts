import { isOccasionId, type OccasionId } from "./occasions";
import { PACKAGES, isPackageId, type PackageId } from "./packages";

export const CREATE_STEPS = [
  "occasion",
  "package",
  "style",
  "details",
  "photos",
  "music",
  "schedule",
  "preview",
  "review",
] as const;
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

/** The steps that apply to a package. Photos, music and scheduling appear only when included. */
export function stepsFor(pkg: PackageId | null | undefined): CreateStep[] {
  if (pkg === undefined) return [...CREATE_STEPS];
  return CREATE_STEPS.filter((step) => {
    if (step === "photos") return pkg !== null && PACKAGES[pkg].limits.maxPhotos > 0;
    if (step === "music") return pkg !== null && PACKAGES[pkg].limits.ambientMusic;
    if (step === "schedule") return pkg !== null && PACKAGES[pkg].limits.scheduledUnlock;
    return true;
  });
}

/** The first step the sender still needs to complete. */
export function initialStep(selection: CreateSelection): CreateStep {
  if (!selection.occasion) return "occasion";
  return "package";
}

/** Whether the selection allows leaving a step. Later steps are validated by the builder form. */
export function canAdvance(step: CreateStep, selection: CreateSelection): boolean {
  switch (step) {
    case "occasion":
      return selection.occasion !== null;
    case "package":
      return selection.occasion !== null && selection.package !== null;
    case "review":
      return false;
    default:
      return selection.occasion !== null && selection.package !== null;
  }
}

function move(step: CreateStep, pkg: PackageId | null | undefined, delta: 1 | -1): CreateStep {
  const steps = stepsFor(pkg);
  let index = CREATE_STEPS.indexOf(step);
  do {
    index += delta;
  } while (index >= 0 && index < CREATE_STEPS.length && !steps.includes(CREATE_STEPS[index]!));
  return CREATE_STEPS[index] ?? step;
}

export function nextStep(step: CreateStep, pkg?: PackageId | null): CreateStep {
  return move(step, pkg, 1);
}

export function previousStep(step: CreateStep, pkg?: PackageId | null): CreateStep {
  return move(step, pkg, -1);
}

export function createHref(selection: Partial<CreateSelection> = {}): string {
  const params = new URLSearchParams();
  if (selection.occasion) params.set("occasion", selection.occasion);
  if (selection.package) params.set("package", selection.package);
  const query = params.toString();
  return query ? `/create?${query}` : "/create";
}
