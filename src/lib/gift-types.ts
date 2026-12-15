import type { PhotoVariant } from "./examples";
import type { MusicTrackId } from "./music";
import type { OccasionId, RevealStyle } from "./occasions";
import type { PackageId } from "./packages";

export const GIFT_STATUSES = ["draft", "pending_payment", "paid", "expired"] as const;
export type GiftStatus = (typeof GIFT_STATUSES)[number];

/** A photo ready to render. Real gifts use signed URLs; samples use an illustration. */
export interface GiftPhotoView {
  id: string;
  position: number;
  width: number;
  height: number;
  src?: string;
  srcSet?: string;
  illustration?: PhotoVariant;
}

/** Soundtrack for a paid (or preview) experience. Never exposed on locked/unpaid gifts. */
export type GiftMusicView =
  | { kind: "curated"; trackId: MusicTrackId; title: string; src: string }
  | { kind: "custom"; title: string; src: string };

/** Everything the recipient experience needs — and nothing more. */
export interface GiftRenderData {
  occasion: OccasionId;
  package: PackageId;
  revealStyle: RevealStyle;
  senderName: string;
  recipientName: string;
  message: string;
  finalQuestion: string | null;
  sinceDate: string | null;
  photos: GiftPhotoView[];
  music: GiftMusicView | null;
}

export type RecipientGiftResponse =
  | { state: "ready"; gift: GiftRenderData }
  | { state: "locked"; unlockAt: string; serverNow: string };

export type PublicStatusResponse =
  | { state: "ready" }
  | { state: "locked"; unlockAt: string; serverNow: string }
  | { state: "expired" };

/** What the sender sees about their own gift (requires the edit token). */
export interface SenderGiftView {
  publicId: string;
  status: GiftStatus;
  shareUrl: string | null;
  occasion: OccasionId;
  package: PackageId;
  revealStyle: RevealStyle;
  senderName: string;
  recipientName: string;
  message: string;
  finalQuestion: string | null;
  sinceDate: string | null;
  unlockAt: string | null;
  amountPaise: number;
  paidAt: string | null;
  expiresAt: string;
  viewCount: number;
  openedAt: string | null;
  answer: "yes" | "no" | null;
  photos: GiftPhotoView[];
  music: GiftMusicView | null;
  /** True when Ultimate custom audio is attached (builder UI). */
  hasCustomMusic: boolean;
}

export interface CreateGiftResponse {
  publicId: string;
  editToken: string;
  gift: SenderGiftView;
}

/** Fields the browser POSTs to PayU Hosted Checkout. */
export interface PayuCheckoutParams {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
  surl: string;
  furl: string;
  hash: string;
  udf1: string;
  udf2: string;
  udf3: string;
  udf4: string;
  udf5: string;
}

export interface CheckoutSession {
  provider: "razorpay" | "payu" | "local";
  keyId: string;
  orderId: string;
  amountPaise: number;
  currency: "INR";
  publicId: string;
  description: string;
  /** Present when provider is `payu`. */
  payu?: { actionUrl: string; params: PayuCheckoutParams };
}

export interface PresignResponse {
  uploadUrl: string;
  uploadHeaders: Record<string, string>;
  uploadToken: string;
  expiresAt: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; fields?: Record<string, string> } };
