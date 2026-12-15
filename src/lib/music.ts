import type { OccasionId } from "./occasions";

export const MUSIC_TRACK_IDS = [
  "soft-piano",
  "warm-strings",
  "gentle-guitar",
  "festive-glow",
  "midnight-sparkle",
  "intimate-stars",
  "soft-breeze",
  "golden-light",
] as const;

export type MusicTrackId = (typeof MUSIC_TRACK_IDS)[number];

export interface MusicTrack {
  id: MusicTrackId;
  title: string;
  mood: string;
  /** Public path under /music — short CC0 ambient loop. */
  src: string;
  suggestedOccasions: readonly OccasionId[];
}

export const MUSIC_TRACKS: Record<MusicTrackId, MusicTrack> = {
  "soft-piano": {
    id: "soft-piano",
    title: "Soft Piano",
    mood: "Gentle arpeggio — warm and close",
    src: "/music/soft-piano.wav",
    suggestedOccasions: ["anniversary", "i-love-you", "thank-you"],
  },
  "warm-strings": {
    id: "warm-strings",
    title: "Warm Strings",
    mood: "Slow cinematic pad with soft swell",
    src: "/music/warm-strings.wav",
    suggestedOccasions: ["anniversary", "missing-you", "sorry"],
  },
  "gentle-guitar": {
    id: "gentle-guitar",
    title: "Gentle Guitar",
    mood: "Plucked notes — easy and heartfelt",
    src: "/music/gentle-guitar.wav",
    suggestedOccasions: ["friendship", "just-because", "thank-you"],
  },
  "festive-glow": {
    id: "festive-glow",
    title: "Festive Glow",
    mood: "Bright bells over a warm drone",
    src: "/music/festive-glow.wav",
    suggestedOccasions: ["christmas", "congratulations"],
  },
  "midnight-sparkle": {
    id: "midnight-sparkle",
    title: "Midnight Sparkle",
    mood: "Deep bass with champagne twinkles",
    src: "/music/midnight-sparkle.wav",
    suggestedOccasions: ["new-year", "congratulations"],
  },
  "intimate-stars": {
    id: "intimate-stars",
    title: "Intimate Stars",
    mood: "Sparse low notes — quiet and royal",
    src: "/music/intimate-stars.wav",
    suggestedOccasions: ["proposal", "i-love-you"],
  },
  "soft-breeze": {
    id: "soft-breeze",
    title: "Soft Breeze",
    mood: "Airy chimes that drift like wind",
    src: "/music/soft-breeze.wav",
    suggestedOccasions: ["birthday", "friendship", "just-because"],
  },
  "golden-light": {
    id: "golden-light",
    title: "Golden Light",
    mood: "Ascending motif — bright celebration",
    src: "/music/golden-light.wav",
    suggestedOccasions: ["birthday", "congratulations", "christmas"],
  },
};

export const MUSIC_TRACK_LIST: readonly MusicTrack[] = MUSIC_TRACK_IDS.map((id) => MUSIC_TRACKS[id]);

const OCCASION_DEFAULTS: Partial<Record<OccasionId, MusicTrackId>> = {
  birthday: "golden-light",
  anniversary: "soft-piano",
  "i-love-you": "intimate-stars",
  sorry: "warm-strings",
  "thank-you": "soft-piano",
  friendship: "gentle-guitar",
  proposal: "intimate-stars",
  "missing-you": "warm-strings",
  congratulations: "golden-light",
  "just-because": "soft-breeze",
  christmas: "festive-glow",
  "new-year": "midnight-sparkle",
};

export function isMusicTrackId(value: unknown): value is MusicTrackId {
  return typeof value === "string" && (MUSIC_TRACK_IDS as readonly string[]).includes(value);
}

export function getMusicTrack(id: MusicTrackId): MusicTrack {
  return MUSIC_TRACKS[id];
}

/** Suggested curated track for an occasion; falls back to soft piano. */
export function defaultMusicTrackId(occasion: OccasionId): MusicTrackId {
  return OCCASION_DEFAULTS[occasion] ?? "soft-piano";
}
