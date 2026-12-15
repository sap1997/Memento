/** Data lifecycle policy. Referenced by the API, the cleanup job and the privacy policy. */
export const RETENTION = {
  /** Unpaid drafts (and their photos) are deleted after this many hours. */
  draftHours: 48,
  /** Paid gifts stay viewable for this many days after payment or unlock, whichever is later. */
  paidDays: 365,
  /** Temporary upload objects that were never finalised are deleted after this many hours. */
  uploadTmpHours: 24,
} as const;

export const UNLOCK_LIMITS = {
  /** A scheduled unlock must be at least this far in the future when saved. */
  minLeadMinutes: 5,
  /** …and at most this far ahead. */
  maxDays: 365,
} as const;

export const MEDIA_LIMITS = {
  maxBytes: 5 * 1024 * 1024,
  maxPhotos: 5,
  allowedTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  /** Presigned upload URLs are valid for this many seconds. */
  uploadUrlTtlSeconds: 600,
  /** Signed read URLs for photos are valid for this many seconds. */
  readUrlTtlSeconds: 3600,
  /** Decoded images larger than this many pixels are rejected (decompression-bomb guard). */
  maxInputPixels: 40_000_000,
} as const;

export type AllowedImageType = (typeof MEDIA_LIMITS.allowedTypes)[number];

/** Custom soundtrack uploads (Ultimate only). */
export const AUDIO_LIMITS = {
  maxBytes: 3 * 1024 * 1024,
  allowedTypes: ["audio/mpeg", "audio/mp4", "audio/aac"] as const,
  uploadUrlTtlSeconds: MEDIA_LIMITS.uploadUrlTtlSeconds,
  readUrlTtlSeconds: MEDIA_LIMITS.readUrlTtlSeconds,
} as const;

export type AllowedAudioType = (typeof AUDIO_LIMITS.allowedTypes)[number];
