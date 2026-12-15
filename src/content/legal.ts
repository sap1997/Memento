import { MEDIA_LIMITS, RETENTION } from "@/lib/retention";

export const LEGAL_SLUGS = ["privacy", "terms", "refunds"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export interface LegalDocument {
  title: string;
  summary: string;
  updated: string;
  sections: ReadonlyArray<{ heading: string; body: readonly string[] }>;
}

/**
 * Draft policies written in plain language. They must be reviewed by a
 * qualified professional before launch.
 */
export const LEGAL_DOCUMENTS: Record<LegalSlug, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    summary: "What we collect to make your surprise, and how we keep it private.",
    updated: "Draft — November 2026",
    sections: [
      {
        heading: "What we collect",
        body: [
          "To create a surprise we store the names, message, dates and photos you provide, along with payment status from our payment processor (Razorpay). We do not store your card or UPI details. We keep the payment ID; we don't store your email or phone number. If you recover a lost link, we check the details you enter against Razorpay's record of the payment at that moment.",
          "Recipients can open a surprise without creating an account. We count views without storing IP addresses: each visit is reduced to a keyed, one-way hash that changes daily, so a person is counted at most once a day.",
          "We record a small set of product events (such as “checkout started” or “link shared”) without names, messages or contact details.",
        ],
      },
      {
        heading: "How surprises stay private",
        body: [
          "Each surprise has an unguessable private link. Surprises are never listed publicly and are excluded from search engines, and link previews never show names or messages.",
          "Nothing is visible until payment is confirmed by our server with Razorpay. A scheduled surprise shows only a countdown until it unlocks.",
          `Photos are stored privately and served only through signed links that expire within ${MEDIA_LIMITS.readUrlTtlSeconds / 3600} hour. Every photo is re-encoded on upload, which removes location, camera and other metadata.`,
        ],
      },
      {
        heading: "Retention",
        body: [
          `Unpaid drafts and their photos are deleted after ${RETENTION.draftHours} hours. Incomplete uploads are deleted after ${RETENTION.uploadTmpHours} hours.`,
          `Paid surprises stay available for ${RETENTION.paidDays} days after payment, or after the unlock time for scheduled surprises. After that, names, messages and photos are permanently deleted; only the payment record needed for accounting is kept.`,
          "You can delete a surprise at any time from its page in the browser you created it with. Deletion removes its content and photos immediately.",
        ],
      },
      {
        heading: "Contact",
        body: ["For any privacy request, including deletion, email hello@wishora.in."],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    summary: "The ground rules for creating and sharing Wishora surprises.",
    updated: "Draft — November 2026",
    sections: [
      {
        heading: "Using Wishora",
        body: [
          "You may create surprises for personal, non-commercial use. You are responsible for the content you add and must have the right to share any photos you upload.",
        ],
      },
      {
        heading: "Acceptable content",
        body: [
          "Do not use Wishora for harassment, hateful, explicit or unlawful content. We may remove surprises that violate these terms.",
        ],
      },
      {
        heading: "Payments",
        body: [
          "Packages are one-time purchases priced in Indian Rupees. A surprise becomes viewable only after payment is confirmed by our payment processor.",
        ],
      },
    ],
  },
  refunds: {
    title: "Refund Policy",
    summary: "When and how you can get your money back.",
    updated: "Draft — November 2026",
    sections: [
      {
        heading: "Before it's opened",
        body: [
          "If your surprise has not been opened by the recipient, you can request a full refund within 7 days of purchase.",
        ],
      },
      {
        heading: "Technical problems",
        body: [
          "If a surprise fails to work because of a problem on our side, we will fix it or refund you in full.",
        ],
      },
      {
        heading: "How to request",
        body: ["Email hello@wishora.in with your surprise link and payment reference. Refunds go back to the original payment method."],
      },
    ],
  },
};
