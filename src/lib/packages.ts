export const PACKAGE_IDS = ["mini", "premium", "ultimate"] as const;

export type PackageId = (typeof PACKAGE_IDS)[number];

export interface PackageLimits {
  maxPhotos: number;
  daysTogetherCounter: boolean;
  scheduledUnlock: boolean;
  finaleAnimation: boolean;
  /** Curated ambient soundtrack picker. */
  ambientMusic: boolean;
  /** Sender-uploaded custom audio (replaces curated when set). */
  customMusic: boolean;
}

export interface GiftPackage {
  id: PackageId;
  name: string;
  /**
   * Price in paise. This constant is the single source of truth for pricing;
   * the checkout API (Phase 6) reads it server-side and never trusts the client.
   */
  pricePaise: number;
  tagline: string;
  /** Features introduced by this tier (on top of the previous tier). */
  features: readonly string[];
  /** Name of the tier this one builds on, if any. */
  includesTier?: PackageId;
  recommended: boolean;
  limits: PackageLimits;
}

export const PACKAGES: Record<PackageId, GiftPackage> = {
  mini: {
    id: "mini",
    name: "Mini",
    pricePaise: 4900,
    tagline: "A sweet little surprise",
    features: [
      "One personalised animated reveal",
      "Sender and recipient names",
      "Your personal message",
      "Choice of reveal style",
      "Private shareable link",
    ],
    recommended: false,
    limits: {
      maxPhotos: 0,
      daysTogetherCounter: false,
      scheduledUnlock: false,
      finaleAnimation: false,
      ambientMusic: false,
      customMusic: false,
    },
  },
  premium: {
    id: "premium",
    name: "Premium",
    pricePaise: 9900,
    tagline: "The one they'll screenshot",
    features: [
      "Together-for-N-days counter",
      "One photo in a Polaroid frame",
      "Ambient music for the reveal",
      "Additional animations",
      "Enhanced reveal experience",
    ],
    includesTier: "mini",
    recommended: true,
    limits: {
      maxPhotos: 1,
      daysTogetherCounter: true,
      scheduledUnlock: false,
      finaleAnimation: false,
      ambientMusic: true,
      customMusic: false,
    },
  },
  ultimate: {
    id: "ultimate",
    name: "Ultimate",
    pricePaise: 19900,
    tagline: "The full, unforgettable show",
    features: [
      "Photo gallery with up to five images",
      "Scheduled unlock at a date and time",
      "Custom song upload",
      "Special finale animation",
      "More elaborate reveal sequence",
    ],
    includesTier: "premium",
    recommended: false,
    limits: {
      maxPhotos: 5,
      daysTogetherCounter: true,
      scheduledUnlock: true,
      finaleAnimation: true,
      ambientMusic: true,
      customMusic: true,
    },
  },
};

export const PACKAGE_LIST: readonly GiftPackage[] = PACKAGE_IDS.map((id) => PACKAGES[id]);

export function isPackageId(value: unknown): value is PackageId {
  return typeof value === "string" && (PACKAGE_IDS as readonly string[]).includes(value);
}

export function getPackage(id: PackageId): GiftPackage {
  return PACKAGES[id];
}

/** Every feature a package includes, inherited tiers first. */
export function allFeatures(id: PackageId): string[] {
  const pkg = PACKAGES[id];
  const inherited = pkg.includesTier ? allFeatures(pkg.includesTier) : [];
  return [...inherited, ...pkg.features];
}
