import "server-only";
import { randomUUID } from "node:crypto";
import {
  allowsAmbientMusic,
  allowsCustomMusic,
  checkGiftRules,
  giftInputSchema,
  type GiftFields,
} from "@/lib/gift-schema";
import type { GiftMusicView, GiftPhotoView, GiftRenderData, SenderGiftView } from "@/lib/gift-types";
import { getMusicTrack, isMusicTrackId } from "@/lib/music";
import { PACKAGES } from "@/lib/packages";
import {
  AUDIO_LIMITS,
  MEDIA_LIMITS,
  RETENTION,
  type AllowedAudioType,
  type AllowedImageType,
} from "@/lib/retention";
import { isLocked } from "@/lib/unlock";
import { track } from "./analytics";
import { isValidPublicId, newEditToken, newPublicId, safeEqual, sha256 } from "./crypto";
import { siteUrl } from "./env";
import { ApiError, notFound } from "./http";
import { ImageRejectedError, processImage } from "./images";
import { services } from "./services";
import { keys } from "./storage/types";
import type { GiftContent, GiftRecord, PhotoRecord } from "./store/types";
import { signUploadToken, verifyUploadToken } from "./upload-token";

export function shareUrl(publicId: string): string {
  return `${siteUrl()}/g/${publicId}`;
}

export function isEditable(gift: GiftRecord): boolean {
  return gift.status === "draft" || gift.status === "pending_payment";
}

/** Converts validated fields into stored content. The price always comes from the server catalogue. */
export function toContent(fields: GiftFields, options: { clearCustomMusic?: boolean } = {}): GiftContent {
  const musicTrackId =
    allowsAmbientMusic(fields.package) && fields.musicTrackId && isMusicTrackId(fields.musicTrackId)
      ? fields.musicTrackId
      : null;
  return {
    occasion: fields.occasion,
    package: fields.package,
    revealStyle: fields.revealStyle,
    senderName: fields.senderName,
    recipientName: fields.recipientName,
    message: fields.message,
    finalQuestion: fields.finalQuestion || null,
    sinceDate: fields.sinceDate || null,
    unlockAt: fields.unlockAt ? new Date(fields.unlockAt).toISOString() : null,
    musicTrackId,
    clearCustomMusic: options.clearCustomMusic,
    amountPaise: PACKAGES[fields.package].pricePaise,
  };
}

function parseFields(input: unknown, now: Date): GiftFields {
  return giftInputSchema(now).parse(input);
}

/** Loads a gift for its sender. Wrong IDs and wrong tokens look identical (404). */
export async function authorizeSender(publicId: string, token: string): Promise<GiftRecord> {
  if (!isValidPublicId(publicId)) throw notFound();
  const gift = await services().store.getGiftByPublicId(publicId);
  if (!gift || !safeEqual(gift.editTokenHash, sha256(token))) throw notFound();
  return gift;
}

export async function createGift(input: unknown, now = new Date()) {
  const content = toContent(parseFields(input, now));
  const { store } = services();
  const editToken = newEditToken();
  const expiresAt = new Date(now.getTime() + RETENTION.draftHours * 3_600_000).toISOString();

  let gift: GiftRecord | null = null;
  for (let attempt = 0; attempt < 3 && !gift; attempt += 1) {
    const publicId = newPublicId();
    if (await store.getGiftByPublicId(publicId)) continue;
    gift = await store.createGift({ ...content, publicId, editTokenHash: sha256(editToken), expiresAt });
  }
  if (!gift) throw new Error("Could not allocate a gift ID");

  await track("gift_created", gift.id, { occasion: gift.occasion, package: gift.package, reveal: gift.revealStyle });
  return { publicId: gift.publicId, editToken, gift: await senderView(gift) };
}

export async function updateGift(gift: GiftRecord, input: unknown, now = new Date()) {
  if (!isEditable(gift)) throw alreadyPaid();
  const fields = parseFields(input, now);
  const clearCustomMusic =
    Boolean(gift.musicR2Key) &&
    (!allowsCustomMusic(fields.package) || Boolean(fields.musicTrackId));
  const previousKey = clearCustomMusic ? gift.musicR2Key : null;
  const content = toContent(fields, { clearCustomMusic });
  const { store } = services();
  const updated = await store.updateDraft(gift.id, content);
  if (!updated) throw alreadyPaid();

  if (previousKey) await services().storage.delete([previousKey]).catch(() => undefined);

  const max = PACKAGES[updated.package].limits.maxPhotos;
  const photos = await store.listPhotos(updated.id);
  for (const extra of photos.slice(max)) {
    const removed = await store.deletePhoto(updated.id, extra.id);
    if (removed) await services().storage.delete([removed.r2Key, keys.photoSmall(removed.r2Key)]).catch(() => undefined);
  }
  return senderView(updated);
}

export async function deleteGift(gift: GiftRecord): Promise<void> {
  const { store, storage } = services();
  const objectKeys = await store.deleteGift(gift.id);
  await storage.delete(objectKeys.flatMap((key) => (key.endsWith(".webp") ? [key, keys.photoSmall(key)] : [key])));
}

function alreadyPaid() {
  return new ApiError(409, "not_editable", "This surprise has already been paid for, so it can't be changed.");
}

export async function photoViews(photos: PhotoRecord[]): Promise<GiftPhotoView[]> {
  // Avoid initializing R2 when there are no photos (create/draft must work before R2 is configured).
  if (photos.length === 0) return [];
  const { storage } = services();
  const views: GiftPhotoView[] = [];
  for (const photo of photos) {
    try {
      const [full, small] = await Promise.all([
        storage.signedGetUrl(photo.r2Key, MEDIA_LIMITS.readUrlTtlSeconds),
        storage.signedGetUrl(keys.photoSmall(photo.r2Key), MEDIA_LIMITS.readUrlTtlSeconds),
      ]);
      const scale = Math.min(1, 800 / Math.max(photo.width, photo.height));
      const smallWidth = Math.round(photo.width * scale);
      views.push({
        id: photo.id,
        position: photo.position,
        width: photo.width,
        height: photo.height,
        src: full,
        srcSet: smallWidth < photo.width ? `${small} ${smallWidth}w, ${full} ${photo.width}w` : undefined,
      });
    } catch (error) {
      // Don't fail the whole draft save if one signed URL can't be minted.
      console.error("[wishora] photo signed URL failed:", photo.id, error);
    }
  }
  return views;
}

async function musicView(gift: GiftRecord): Promise<GiftMusicView | null> {
  if (gift.status === "expired") return null;
  if (gift.musicR2Key && allowsCustomMusic(gift.package)) {
    const src = await services().storage.signedGetUrl(gift.musicR2Key, AUDIO_LIMITS.readUrlTtlSeconds);
    return { kind: "custom", title: "Your song", src };
  }
  if (gift.musicTrackId && allowsAmbientMusic(gift.package) && isMusicTrackId(gift.musicTrackId)) {
    const track = getMusicTrack(gift.musicTrackId);
    return { kind: "curated", trackId: track.id, title: track.title, src: track.src };
  }
  return null;
}

export async function senderView(gift: GiftRecord): Promise<SenderGiftView> {
  const photos = gift.status === "expired" ? [] : await photoViews(await services().store.listPhotos(gift.id));
  const music = await musicView(gift);
  return {
    publicId: gift.publicId,
    status: gift.status,
    shareUrl: gift.status === "paid" ? shareUrl(gift.publicId) : null,
    occasion: gift.occasion,
    package: gift.package,
    revealStyle: gift.revealStyle,
    senderName: gift.senderName,
    recipientName: gift.recipientName,
    message: gift.message,
    finalQuestion: gift.finalQuestion,
    sinceDate: gift.sinceDate,
    unlockAt: gift.unlockAt,
    amountPaise: gift.amountPaise,
    paidAt: gift.paidAt,
    expiresAt: gift.expiresAt,
    viewCount: gift.viewCount,
    openedAt: gift.openedAt,
    answer: gift.answer,
    photos,
    music,
    hasCustomMusic: Boolean(gift.musicR2Key),
  };
}

/* ───────────────────────── Photos ───────────────────────── */

export async function presignPhoto(gift: GiftRecord, input: { contentType: AllowedImageType; size: number }) {
  if (!isEditable(gift)) throw alreadyPaid();
  const max = PACKAGES[gift.package].limits.maxPhotos;
  const { store, storage, secret } = services();
  if (max === 0) throw new ApiError(409, "photos_not_included", "Photos aren't included with the Mini package.");
  if ((await store.listPhotos(gift.id)).length >= max) {
    throw new ApiError(409, "photo_limit", `Your package includes up to ${max} photo${max === 1 ? "" : "s"}.`);
  }
  const uploadId = randomUUID();
  const ttl = MEDIA_LIMITS.uploadUrlTtlSeconds;
  const upload = await storage.presignPut(keys.upload(gift.id, uploadId), input.contentType, input.size, ttl);
  const expires = Math.floor(Date.now() / 1000) + ttl;
  return {
    uploadUrl: upload.url,
    uploadHeaders: upload.headers,
    // The finalise window is a little longer than the upload window to allow slow connections.
    uploadToken: signUploadToken({ g: gift.id, u: uploadId, t: input.contentType, l: input.size, e: expires + 600 }, secret),
    expiresAt: new Date(expires * 1000).toISOString(),
  };
}

export async function finalizePhoto(gift: GiftRecord, uploadToken: string): Promise<GiftPhotoView> {
  if (!isEditable(gift)) throw alreadyPaid();
  const { store, storage, secret } = services();
  const claim = verifyUploadToken(uploadToken, secret);
  if (!claim || claim.g !== gift.id) throw new ApiError(403, "invalid_upload", "That upload has expired. Please try again.");

  const tmpKey = keys.upload(gift.id, claim.u);
  try {
    let buffer: Buffer | null;
    try {
      buffer = await storage.get(tmpKey, MEDIA_LIMITS.maxBytes);
    } catch (error) {
      if (error instanceof RangeError) throw new ApiError(413, "file_too_large", "Photos can be up to 5 MB.");
      throw error;
    }
    if (!buffer) throw new ApiError(400, "upload_missing", "We didn't receive that photo. Please try again.");
    if (buffer.byteLength !== claim.l) throw new ApiError(400, "upload_mismatch", "That upload didn't complete. Please try again.");

    let image;
    try {
      image = await processImage(buffer, claim.t);
    } catch (error) {
      if (error instanceof ImageRejectedError || (error instanceof Error && error.name === "ImageRejectedError")) {
        throw new ApiError(422, "invalid_image", error.message);
      }
      throw error;
    }

    const photoKey = keys.photo(gift.id, claim.u);
    await Promise.all([
      storage.put(photoKey, image.full, image.contentType),
      storage.put(keys.photoSmall(photoKey), image.small, image.contentType),
    ]);

    const result = await store.addPhoto({
      giftId: gift.id,
      photoId: claim.u,
      r2Key: photoKey,
      width: image.width,
      height: image.height,
      maxPhotos: PACKAGES[gift.package].limits.maxPhotos,
    });
    if (result.result !== "added") {
      await storage.delete([photoKey, keys.photoSmall(photoKey)]);
      if (result.result === "limit") throw new ApiError(409, "photo_limit", "You've reached the photo limit for this package.");
      if (result.result === "not_editable") throw alreadyPaid();
      throw notFound();
    }
    const [view] = await photoViews([result.photo]);
    return view!;
  } finally {
    await storage.delete([tmpKey]).catch(() => undefined);
  }
}

export async function removePhoto(gift: GiftRecord, photoId: string): Promise<void> {
  if (!isEditable(gift)) throw alreadyPaid();
  const { store, storage } = services();
  const removed = await store.deletePhoto(gift.id, photoId);
  if (!removed) throw notFound();
  await storage.delete([removed.r2Key, keys.photoSmall(removed.r2Key)]);
}

/* ───────────────────────── Custom music ───────────────────────── */

export async function presignAudio(gift: GiftRecord, input: { contentType: AllowedAudioType; size: number }) {
  if (!isEditable(gift)) throw alreadyPaid();
  if (!allowsCustomMusic(gift.package)) {
    throw new ApiError(409, "music_not_included", "Custom song upload is only available with Ultimate.");
  }
  const { storage, secret } = services();
  const uploadId = randomUUID();
  const ttl = AUDIO_LIMITS.uploadUrlTtlSeconds;
  const upload = await storage.presignPut(keys.upload(gift.id, uploadId), input.contentType, input.size, ttl);
  const expires = Math.floor(Date.now() / 1000) + ttl;
  return {
    uploadUrl: upload.url,
    uploadHeaders: upload.headers,
    uploadToken: signUploadToken({ g: gift.id, u: uploadId, t: input.contentType, l: input.size, e: expires + 600 }, secret),
    expiresAt: new Date(expires * 1000).toISOString(),
  };
}

const AUDIO_SNIFF: Record<AllowedAudioType, (buf: Buffer) => boolean> = {
  "audio/mpeg": (buf) =>
    (buf.length >= 3 && buf[0] === 0xff && (buf[1]! & 0xe0) === 0xe0) ||
    (buf.length >= 3 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33),
  "audio/mp4": (buf) => buf.length >= 8 && buf.subarray(4, 8).toString("ascii") === "ftyp",
  "audio/aac": (buf) => buf.length >= 2 && buf[0] === 0xff && (buf[1]! & 0xf6) === 0xf0,
};

export async function finalizeAudio(gift: GiftRecord, uploadToken: string): Promise<GiftMusicView> {
  if (!isEditable(gift)) throw alreadyPaid();
  if (!allowsCustomMusic(gift.package)) {
    throw new ApiError(409, "music_not_included", "Custom song upload is only available with Ultimate.");
  }
  const { store, storage, secret } = services();
  const claim = verifyUploadToken(uploadToken, secret);
  if (!claim || claim.g !== gift.id) throw new ApiError(403, "invalid_upload", "That upload has expired. Please try again.");
  if (!(AUDIO_LIMITS.allowedTypes as readonly string[]).includes(claim.t)) {
    throw new ApiError(422, "invalid_audio", "Please upload an MP3 or M4A audio file.");
  }

  const tmpKey = keys.upload(gift.id, claim.u);
  try {
    let buffer: Buffer | null;
    try {
      buffer = await storage.get(tmpKey, AUDIO_LIMITS.maxBytes);
    } catch (error) {
      if (error instanceof RangeError) throw new ApiError(413, "file_too_large", "Audio can be up to 3 MB.");
      throw error;
    }
    if (!buffer) throw new ApiError(400, "upload_missing", "We didn't receive that audio. Please try again.");
    if (buffer.byteLength !== claim.l) throw new ApiError(400, "upload_mismatch", "That upload didn't complete. Please try again.");

    const sniff = AUDIO_SNIFF[claim.t as AllowedAudioType];
    if (!sniff?.(buffer)) throw new ApiError(422, "invalid_audio", "That doesn't look like a valid audio file.");

    const audioKey = keys.audio(gift.id, claim.u);
    await storage.put(audioKey, buffer, claim.t);
    const result = await store.setCustomMusic(gift.id, audioKey, true);
    if (result.result !== "set") {
      await storage.delete([audioKey]).catch(() => undefined);
      if (result.result === "not_allowed") {
        throw new ApiError(409, "music_not_included", "Custom song upload is only available with Ultimate.");
      }
      if (result.result === "not_editable") throw alreadyPaid();
      throw notFound();
    }
    if (result.previousKey) await storage.delete([result.previousKey]).catch(() => undefined);
    const src = await storage.signedGetUrl(audioKey, AUDIO_LIMITS.readUrlTtlSeconds);
    return { kind: "custom", title: "Your song", src };
  } finally {
    await storage.delete([tmpKey]).catch(() => undefined);
  }
}

export async function removeCustomMusic(gift: GiftRecord): Promise<void> {
  if (!isEditable(gift)) throw alreadyPaid();
  const { store, storage } = services();
  const result = await store.setCustomMusic(gift.id, null, true);
  if (result.result === "not_found") throw notFound();
  if (result.result === "not_editable") throw alreadyPaid();
  if (result.previousKey) await storage.delete([result.previousKey]).catch(() => undefined);
}

/* ───────────────────────── Recipient ───────────────────────── */

export type RecipientState =
  | { state: "ready"; gift: GiftRenderData; record: GiftRecord }
  | { state: "locked"; unlockAt: string; serverNow: string; record: GiftRecord }
  | { state: "expired" };

export function isExpired(gift: GiftRecord, now: Date): boolean {
  return gift.status === "expired" || (gift.status === "paid" && Date.parse(gift.expiresAt) <= now.getTime());
}

/**
 * The single gate for recipient access. Unpaid or unknown gifts are 404.
 * Locked gifts expose only the unlock time — no names, message or photos.
 */
export async function recipientState(publicId: string, now = new Date()): Promise<RecipientState> {
  if (!isValidPublicId(publicId)) throw notFound();
  const { store } = services();
  const gift = await store.getGiftByPublicId(publicId);
  if (!gift || (gift.status !== "paid" && gift.status !== "expired")) throw notFound();
  if (isExpired(gift, now)) return { state: "expired" };
  if (isLocked(gift.unlockAt, now)) {
    return { state: "locked", unlockAt: gift.unlockAt!, serverNow: now.toISOString(), record: gift };
  }
  const photos = await photoViews(await store.listPhotos(gift.id));
  const music = await musicView(gift);
  return {
    state: "ready",
    record: gift,
    gift: {
      occasion: gift.occasion,
      package: gift.package,
      revealStyle: gift.revealStyle,
      senderName: gift.senderName,
      recipientName: gift.recipientName,
      message: gift.message,
      finalQuestion: gift.finalQuestion,
      sinceDate: gift.sinceDate,
      photos,
      music,
    },
  };
}

/** Re-checks rules that depend on the current time (e.g. an unlock time that has since passed). */
export function checkoutIssues(gift: GiftRecord, now: Date) {
  return checkGiftRules(
    {
      occasion: gift.occasion,
      package: gift.package,
      revealStyle: gift.revealStyle,
      senderName: gift.senderName,
      recipientName: gift.recipientName,
      message: gift.message,
      finalQuestion: gift.finalQuestion,
      sinceDate: gift.sinceDate,
      unlockAt: gift.unlockAt,
      musicTrackId: gift.musicTrackId,
    },
    { now, hasCustomMusic: Boolean(gift.musicR2Key) },
  );
}
