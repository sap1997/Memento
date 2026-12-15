import type { GiftPhotoView, GiftRenderData } from "./gift-types";
import { defaultMusicTrackId, getMusicTrack } from "./music";
import { OCCASIONS, type OccasionId, type RevealStyle } from "./occasions";
import { PACKAGES, type PackageId } from "./packages";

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
  {
    id: "aria-christmas",
    occasion: "christmas",
    package: "ultimate",
    reveal: "gift",
    sender: "Dev",
    recipient: "Aria",
    excerpt: "Under the lights, you are my favourite gift.",
    feature: "gift",
    photo: "city",
  },
  {
    id: "noah-new-year",
    occasion: "new-year",
    package: "premium",
    reveal: "gift",
    sender: "Maya",
    recipient: "Noah",
    excerpt: "Midnight gold, and a year I want to begin with you.",
    feature: "polaroid",
    photo: "city",
  },
];

export function getExample(id: string): ExampleGift | undefined {
  return EXAMPLE_GIFTS.find((example) => example.id === id);
}

const SAMPLE_PHOTOS: readonly PhotoVariant[] = ["sunset", "beach", "city"];

/** Turns a sample into the same data shape a real gift uses, with illustrated photos. */
export function exampleRenderData(example: ExampleGift, now = new Date()): GiftRenderData {
  const occasion = OCCASIONS[example.occasion];
  const maxPhotos = PACKAGES[example.package].limits.maxPhotos;
  const variants =
    maxPhotos === 0 ? [] : maxPhotos === 1 ? [example.photo ?? "sunset"] : [example.photo ?? "sunset", ...SAMPLE_PHOTOS.filter((p) => p !== example.photo)];
  const photos: GiftPhotoView[] = variants.map((illustration, position) => ({
    id: `${example.id}-${position}`,
    position,
    width: 800,
    height: 800,
    illustration,
  }));
  const sinceDate = example.daysTogether
    ? new Date(now.getTime() - example.daysTogether * 86_400_000).toISOString().slice(0, 10)
    : null;
  const music =
    PACKAGES[example.package].limits.ambientMusic
      ? (() => {
          const track = getMusicTrack(defaultMusicTrackId(example.occasion));
          return { kind: "curated" as const, trackId: track.id, title: track.title, src: track.src };
        })()
      : null;
  return {
    occasion: example.occasion,
    package: example.package,
    revealStyle: example.reveal,
    senderName: example.sender,
    recipientName: example.recipient,
    message: `${example.excerpt}\n\n${occasion.defaultMessage}`,
    finalQuestion: example.reveal === "letter" ? occasion.finalQuestion : null,
    sinceDate,
    photos,
    music,
  };
}
