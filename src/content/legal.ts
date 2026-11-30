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
          "To create a surprise we store the names, message, dates and photos you provide, along with payment status from our payment processor. We do not store your card or UPI details.",
          "Recipients can open a surprise without creating an account. We record basic, non-identifying view counts.",
        ],
      },
      {
        heading: "How surprises stay private",
        body: [
          "Each surprise has an unguessable private link. Surprises are never listed publicly and are excluded from search engines.",
          "Photos are stored privately and served through short-lived signed links. Location and camera metadata is removed from images.",
        ],
      },
      {
        heading: "Retention",
        body: [
          "Unpaid drafts are deleted automatically. Paid surprises expire after a published retention period, after which their content and photos are deleted.",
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
