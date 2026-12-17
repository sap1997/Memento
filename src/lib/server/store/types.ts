import type { GiftStatus } from "@/lib/gift-types";
import type { MusicTrackId } from "@/lib/music";
import type { OccasionId, RevealStyle } from "@/lib/occasions";
import type { PackageId } from "@/lib/packages";

export interface GiftRecord {
  id: string;
  publicId: string;
  editTokenHash: string;
  occasion: OccasionId;
  package: PackageId;
  revealStyle: RevealStyle;
  senderName: string;
  recipientName: string;
  message: string;
  finalQuestion: string | null;
  sinceDate: string | null;
  unlockAt: string | null;
  musicTrackId: MusicTrackId | null;
  musicR2Key: string | null;
  status: GiftStatus;
  paymentId: string | null;
  razorpayOrderId: string | null;
  amountPaise: number;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  expiresAt: string;
  viewCount: number;
  openedAt: string | null;
  answer: "yes" | "no" | null;
}

export interface PhotoRecord {
  id: string;
  giftId: string;
  r2Key: string;
  width: number;
  height: number;
  position: number;
  createdAt: string;
}

export interface GiftContent {
  occasion: OccasionId;
  package: PackageId;
  revealStyle: RevealStyle;
  senderName: string;
  recipientName: string;
  message: string;
  finalQuestion: string | null;
  sinceDate: string | null;
  unlockAt: string | null;
  musicTrackId: MusicTrackId | null;
  /** When true on update, clears custom audio. Otherwise leave musicR2Key alone. */
  clearCustomMusic?: boolean;
  amountPaise: number;
}

export interface NewGift extends GiftContent {
  publicId: string;
  editTokenHash: string;
  expiresAt: string;
}

export type MarkPaidResult = "paid" | "already_paid" | "duplicate" | "amount_mismatch" | "not_found";
export type AddPhotoResult =
  | { result: "added"; photo: PhotoRecord }
  | { result: "limit" | "not_editable" | "not_found" };

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: string;
}

export const ANALYTICS_EVENTS = [
  "gift_created",
  "package_selected",
  "checkout_started",
  "payment_succeeded",
  "payment_failed",
  "gift_opened",
  "gift_viewed",
  "share_clicked",
  "final_answer",
] as const;
export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsProps = Record<string, string | number | boolean | null>;

export interface PaymentEvent {
  giftId: string | null;
  orderId: string | null;
  paymentId: string | null;
  event: string;
  amountPaise: number | null;
  detail?: AnalyticsProps;
}

export interface CleanupResult {
  draftsDeleted: number;
  giftsExpired: number;
  /** Object storage keys to delete (photos and custom audio). */
  photoKeys: string[];
}

export type SetMusicResult = "set" | "cleared" | "not_editable" | "not_found" | "not_allowed";

export interface SiteVisitWindowStats {
  pageviews: number;
  uniqueVisitors: number;
  topPaths: { path: string; views: number }[];
}

export interface SiteVisitStats {
  today: SiteVisitWindowStats;
  last7Days: SiteVisitWindowStats;
  allTime: SiteVisitWindowStats;
  giftViews: number;
  giftOpens: number;
}

export interface GiftStore {
  createGift(input: NewGift): Promise<GiftRecord>;
  getGiftByPublicId(publicId: string): Promise<GiftRecord | null>;
  getGiftByOrderId(orderId: string): Promise<GiftRecord | null>;
  getGiftByPaymentId(paymentId: string): Promise<GiftRecord | null>;
  /** Replaces editable content. Only succeeds while the gift is unpaid. Clears the order if the price changed. */
  updateDraft(id: string, content: GiftContent): Promise<GiftRecord | null>;
  /** Attaches a payment order. Only succeeds while the gift is unpaid. */
  setOrder(id: string, orderId: string, amountPaise: number): Promise<GiftRecord | null>;
  markPaid(input: { orderId: string; paymentId: string; amountPaise: number; retentionDays: number }): Promise<MarkPaidResult>;
  deleteGift(id: string): Promise<string[]>;

  listPhotos(giftId: string): Promise<PhotoRecord[]>;
  addPhoto(input: { giftId: string; photoId: string; r2Key: string; width: number; height: number; maxPhotos: number }): Promise<AddPhotoResult>;
  deletePhoto(giftId: string, photoId: string): Promise<PhotoRecord | null>;
  /** Sets or replaces custom audio. Returns the previous r2 key when replaced/cleared. */
  setCustomMusic(giftId: string, r2Key: string | null, allowed: boolean): Promise<{ result: SetMusicResult; previousKey: string | null }>;

  hasWebhookEvent(eventId: string): Promise<boolean>;
  /** Returns true the first time an event ID is seen. */
  claimWebhookEvent(eventId: string, eventType: string): Promise<boolean>;
  recordPaymentEvent(event: PaymentEvent): Promise<void>;
  recordView(giftId: string, visitorHash: string, day: string): Promise<boolean>;
  markOpened(giftId: string): Promise<boolean>;
  setAnswer(giftId: string, answer: "yes" | "no"): Promise<void>;
  recordAnalytics(name: AnalyticsEventName, giftId: string | null, props: AnalyticsProps): Promise<void>;
  countAnalytics(name: AnalyticsEventName, giftId: string): Promise<number>;
  /** Returns true the first time this visitor+day+path is seen. */
  recordSiteVisit(visitorHash: string, day: string, path: string): Promise<boolean>;
  siteVisitStats(now?: Date): Promise<SiteVisitStats>;
  rateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult>;

  cleanup(now: Date): Promise<CleanupResult>;
}
