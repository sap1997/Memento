import type { OccasionId, RevealStyle } from "./occasions";
import type { PackageId } from "./packages";

export type PhotoVariant = "sunset" | "beach" | "city";

/** Mock sample experiences used on the landing page. */
export interface ExampleGift {
  id: string;
  occasion: OccasionId;
  package: PackageId;
  reveal: RevealStyle;
  sender: string;
  recipient: string;
  excerpt: string;
  /** Visual focus of the card. */
  feature: "cake" | "polaroid" | "question" | "envelope" | "gift" | "counter";
  photo?: PhotoVariant;
  daysTogether?: number;
}

export const EXAMPLE_GIFTS: readonly ExampleGift[] = [
  {
    id: "riya-birthday",
    occasion: "birthday",
    package: "ultimate",
    reveal: "gift",
    sender: "Arjun",
    recipient: "Riya",
    excerpt: "Blow out the candles — I already know what I wished for.",
    feature: "cake",
  },
  {
    id: "meera-anniversary",
    occasion: "anniversary",
    package: "premium",
    reveal: "letter",
    sender: "Kabir",
    recipient: "Meera",
    excerpt: "Three years, one terrible first date, and a thousand favourite days.",
    feature: "counter",
    photo: "sunset",
    daysTogether: 1096,
  },
  {
    id: "zoya-proposal",
    occasion: "proposal",
    package: "ultimate",
    reveal: "letter",
    sender: "Rohan",
    recipient: "Zoya",
    excerpt: "Every road I've taken has led me to you.",
    feature: "question",
  },
  {
    id: "ishaan-sorry",
    occasion: "sorry",
    package: "mini",
    reveal: "letter",
    sender: "Tara",
    recipient: "Ishaan",
    excerpt: "You matter to me more than being right.",
    feature: "envelope",
  },
  {
    id: "maa-thank-you",
    occasion: "thank-you",
    package: "mini",
    reveal: "gift",
    sender: "Neha",
    recipient: "Maa",
    excerpt: "For every lunchbox, every late-night call, every quiet sacrifice.",
    feature: "gift",
  },
  {
    id: "sana-friendship",
    occasion: "friendship",
    package: "premium",
    reveal: "gift",
    sender: "Aisha",
    recipient: "Sana",
    excerpt: "Ten years of chaos, and I'd do every second again.",
    feature: "polaroid",
    photo: "beach",
  },
];
