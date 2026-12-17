import "server-only";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { withJsonFile } from "../json-file";
import type {
  AddPhotoResult,
  AnalyticsEventName,
  AnalyticsProps,
  CleanupResult,
  GiftContent,
  GiftRecord,
  GiftStore,
  MarkPaidResult,
  NewGift,
  PaymentEvent,
  PhotoRecord,
  RateLimitResult,
  SetMusicResult,
  SiteVisitStats,
  SiteVisitWindowStats,
} from "./types";

interface Db {
  gifts: GiftRecord[];
  photos: PhotoRecord[];
  webhookEvents: Record<string, { type: string; at: string }>;
  paymentEvents: (PaymentEvent & { at: string })[];
  analytics: { name: AnalyticsEventName; giftId: string | null; props: AnalyticsProps; at: string }[];
  views: Record<string, true>;
  siteVisits: { visitorHash: string; day: string; path: string }[];
  rateLimits: Record<string, { count: number; resetAt: string }>;
}

const empty = (): Db => ({
  gifts: [],
  photos: [],
  webhookEvents: {},
  paymentEvents: [],
  analytics: [],
  views: {},
  siteVisits: [],
  rateLimits: {},
});

function windowStats(
  rows: { visitorHash: string; day: string; path: string }[],
  sinceDay: string | null,
): SiteVisitWindowStats {
  const filtered = sinceDay ? rows.filter((r) => r.day >= sinceDay) : rows;
  const uniques = new Set(filtered.map((r) => r.visitorHash));
  const byPath = new Map<string, number>();
  for (const row of filtered) byPath.set(row.path, (byPath.get(row.path) ?? 0) + 1);
  const topPaths = [...byPath.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, 10);
  return { pageviews: filtered.length, uniqueVisitors: uniques.size, topPaths };
}

/**
 * File-backed store for local development and automated tests. It mirrors the
 * Supabase functions' semantics; every operation runs under an in-process lock.
 * Not for production: it does not coordinate across processes.
 */
export class LocalStore implements GiftStore {
  private readonly file: string;

  constructor(dir: string) {
    this.file = path.join(dir, "db.json");
  }

  private tx<T>(fn: (db: Db) => T | Promise<T>, write = true): Promise<T> {
    return withJsonFile(this.file, empty, fn, write);
  }

  private read<T>(fn: (db: Db) => T): Promise<T> {
    return this.tx(fn, false);
  }

  createGift(input: NewGift): Promise<GiftRecord> {
    return this.tx((db) => {
      const now = new Date().toISOString();
      const { clearCustomMusic: _clear, ...fields } = input;
      const gift: GiftRecord = {
        ...fields,
        musicTrackId: fields.musicTrackId ?? null,
        musicR2Key: null,
        id: randomUUID(),
        status: "draft",
        paymentId: null,
        razorpayOrderId: null,
        createdAt: now,
        updatedAt: now,
        paidAt: null,
        viewCount: 0,
        openedAt: null,
        answer: null,
      };
      db.gifts.push(gift);
      return structuredClone(gift);
    });
  }

  getGiftByPublicId(publicId: string) {
    return this.read((db) => clone(db.gifts.find((g) => g.publicId === publicId)));
  }

  getGiftByOrderId(orderId: string) {
    return this.read((db) => clone(db.gifts.find((g) => g.razorpayOrderId === orderId)));
  }

  getGiftByPaymentId(paymentId: string) {
    return this.read((db) => clone(db.gifts.find((g) => g.paymentId === paymentId)));
  }

  updateDraft(id: string, content: GiftContent) {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === id);
      if (!gift || !isEditable(gift)) return null;
      const priceChanged = gift.amountPaise !== content.amountPaise;
      const { clearCustomMusic, ...fields } = content;
      Object.assign(gift, fields, {
        updatedAt: new Date().toISOString(),
        ...(clearCustomMusic ? { musicR2Key: null } : {}),
      });
      if (priceChanged) {
        gift.razorpayOrderId = null;
        gift.status = "draft";
      }
      return structuredClone(gift);
    });
  }

  setOrder(id: string, orderId: string, amountPaise: number) {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === id);
      if (!gift || !isEditable(gift) || gift.amountPaise !== amountPaise) return null;
      gift.razorpayOrderId = orderId;
      gift.status = "pending_payment";
      gift.updatedAt = new Date().toISOString();
      return structuredClone(gift);
    });
  }

  markPaid({ orderId, paymentId, amountPaise, retentionDays }: { orderId: string; paymentId: string; amountPaise: number; retentionDays: number }) {
    return this.tx((db): MarkPaidResult => {
      const gift = db.gifts.find((g) => g.razorpayOrderId === orderId);
      if (!gift || gift.status === "expired") return "not_found";
      if (gift.status === "paid") return gift.paymentId === paymentId ? "already_paid" : "duplicate";
      if (gift.amountPaise !== amountPaise) return "amount_mismatch";
      if (db.gifts.some((g) => g.paymentId === paymentId)) return "duplicate";
      const now = Date.now();
      const base = Math.max(now, gift.unlockAt ? Date.parse(gift.unlockAt) : now);
      Object.assign(gift, {
        status: "paid",
        paymentId,
        paidAt: new Date(now).toISOString(),
        updatedAt: new Date(now).toISOString(),
        expiresAt: new Date(base + retentionDays * 86_400_000).toISOString(),
      });
      return "paid";
    });
  }

  deleteGift(id: string) {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === id);
      const keys = db.photos.filter((p) => p.giftId === id).map((p) => p.r2Key);
      if (gift?.musicR2Key) keys.push(gift.musicR2Key);
      db.photos = db.photos.filter((p) => p.giftId !== id);
      db.gifts = db.gifts.filter((g) => g.id !== id);
      for (const key of Object.keys(db.views)) if (key.startsWith(`${id}|`)) delete db.views[key];
      return keys;
    });
  }

  listPhotos(giftId: string) {
    return this.read((db) =>
      db.photos.filter((p) => p.giftId === giftId).sort((a, b) => a.position - b.position).map((p) => ({ ...p })),
    );
  }

  addPhoto(input: { giftId: string; photoId: string; r2Key: string; width: number; height: number; maxPhotos: number }) {
    return this.tx((db): AddPhotoResult => {
      const gift = db.gifts.find((g) => g.id === input.giftId);
      if (!gift) return { result: "not_found" };
      if (!isEditable(gift)) return { result: "not_editable" };
      const existing = db.photos.filter((p) => p.giftId === input.giftId);
      const same = existing.find((p) => p.id === input.photoId);
      if (same) return { result: "added", photo: { ...same } };
      if (existing.length >= input.maxPhotos) return { result: "limit" };
      const taken = new Set(existing.map((p) => p.position));
      let position = 0;
      while (taken.has(position)) position += 1;
      const photo: PhotoRecord = {
        id: input.photoId,
        giftId: input.giftId,
        r2Key: input.r2Key,
        width: input.width,
        height: input.height,
        position,
        createdAt: new Date().toISOString(),
      };
      db.photos.push(photo);
      return { result: "added", photo: { ...photo } };
    });
  }

  deletePhoto(giftId: string, photoId: string) {
    return this.tx((db) => {
      const photo = db.photos.find((p) => p.giftId === giftId && p.id === photoId);
      if (!photo) return null;
      db.photos = db.photos.filter((p) => p !== photo);
      return { ...photo };
    });
  }

  setCustomMusic(giftId: string, r2Key: string | null, allowed: boolean) {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === giftId);
      if (!gift) return { result: "not_found" as SetMusicResult, previousKey: null };
      if (!isEditable(gift)) return { result: "not_editable" as SetMusicResult, previousKey: null };
      if (r2Key !== null && !allowed) return { result: "not_allowed" as SetMusicResult, previousKey: null };
      const previousKey = gift.musicR2Key;
      gift.musicR2Key = r2Key;
      if (r2Key) gift.musicTrackId = null;
      gift.updatedAt = new Date().toISOString();
      return { result: (r2Key ? "set" : "cleared") as SetMusicResult, previousKey };
    });
  }

  claimWebhookEvent(eventId: string, eventType: string) {
    return this.tx((db) => {
      if (db.webhookEvents[eventId]) return false;
      db.webhookEvents[eventId] = { type: eventType, at: new Date().toISOString() };
      return true;
    });
  }

  hasWebhookEvent(eventId: string) {
    return this.read((db) => Boolean(db.webhookEvents[eventId]));
  }

  recordPaymentEvent(event: PaymentEvent) {
    return this.tx((db) => {
      db.paymentEvents.push({ ...event, at: new Date().toISOString() });
    });
  }

  recordView(giftId: string, visitorHash: string, day: string) {
    return this.tx((db) => {
      const key = `${giftId}|${visitorHash}|${day}`;
      if (db.views[key]) return false;
      const gift = db.gifts.find((g) => g.id === giftId);
      if (!gift) return false;
      db.views[key] = true;
      gift.viewCount += 1;
      return true;
    });
  }

  markOpened(giftId: string) {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === giftId);
      if (!gift || gift.openedAt) return false;
      gift.openedAt = new Date().toISOString();
      return true;
    });
  }

  setAnswer(giftId: string, answer: "yes" | "no") {
    return this.tx((db) => {
      const gift = db.gifts.find((g) => g.id === giftId);
      if (gift) gift.answer = answer;
    });
  }

  recordAnalytics(name: AnalyticsEventName, giftId: string | null, props: AnalyticsProps) {
    return this.tx((db) => {
      db.analytics.push({ name, giftId, props, at: new Date().toISOString() });
    });
  }

  countAnalytics(name: AnalyticsEventName, giftId: string) {
    return this.read((db) => db.analytics.filter((e) => e.name === name && e.giftId === giftId).length);
  }

  recordSiteVisit(visitorHash: string, day: string, path: string) {
    return this.tx((db) => {
      if (!db.siteVisits) db.siteVisits = [];
      if (db.siteVisits.some((v) => v.visitorHash === visitorHash && v.day === day && v.path === path)) {
        return false;
      }
      db.siteVisits.push({ visitorHash, day, path });
      return true;
    });
  }

  siteVisitStats(now = new Date()): Promise<SiteVisitStats> {
    return this.read((db) => {
      const visits = db.siteVisits ?? [];
      const today = now.toISOString().slice(0, 10);
      const last7 = new Date(now);
      last7.setUTCDate(last7.getUTCDate() - 6);
      const last7Day = last7.toISOString().slice(0, 10);
      return {
        today: windowStats(visits, today),
        last7Days: windowStats(visits, last7Day),
        allTime: windowStats(visits, null),
        giftViews: db.analytics.filter((e) => e.name === "gift_viewed").length,
        giftOpens: db.analytics.filter((e) => e.name === "gift_opened").length,
      };
    });
  }

  rateLimit(key: string, limit: number, windowSeconds: number) {
    return this.tx((db): RateLimitResult => {
      const now = Date.now();
      const current = db.rateLimits[key];
      const entry =
        current && Date.parse(current.resetAt) > now
          ? { count: current.count + 1, resetAt: current.resetAt }
          : { count: 1, resetAt: new Date(now + windowSeconds * 1000).toISOString() };
      db.rateLimits[key] = entry;
      return { allowed: entry.count <= limit, remaining: Math.max(limit - entry.count, 0), resetAt: entry.resetAt };
    });
  }

  cleanup(now: Date) {
    return this.tx((db): CleanupResult => {
      const t = now.getTime();
      const photoKeys: string[] = [];
      const dropMedia = (gift: GiftRecord) => {
        for (const p of db.photos) if (p.giftId === gift.id) photoKeys.push(p.r2Key);
        db.photos = db.photos.filter((p) => p.giftId !== gift.id);
        if (gift.musicR2Key) photoKeys.push(gift.musicR2Key);
        gift.musicR2Key = null;
        gift.musicTrackId = null;
      };

      const drafts = db.gifts.filter((g) => isEditable(g) && Date.parse(g.expiresAt) <= t);
      for (const g of drafts) dropMedia(g);
      db.gifts = db.gifts.filter((g) => !drafts.includes(g));

      const expired = db.gifts.filter((g) => g.status === "paid" && Date.parse(g.expiresAt) <= t);
      for (const g of expired) {
        dropMedia(g);
        Object.assign(g, scrubbed(now));
      }

      for (const [key, value] of Object.entries(db.rateLimits)) {
        if (Date.parse(value.resetAt) <= t) delete db.rateLimits[key];
      }
      const cutoff = new Date(t - 2 * 86_400_000).toISOString().slice(0, 10);
      for (const key of Object.keys(db.views)) {
        const day = key.split("|")[2] ?? "";
        if (day < cutoff) delete db.views[key];
      }
      return { draftsDeleted: drafts.length, giftsExpired: expired.length, photoKeys };
    });
  }
}

function isEditable(gift: GiftRecord) {
  return gift.status === "draft" || gift.status === "pending_payment";
}

function clone(gift: GiftRecord | undefined): GiftRecord | null {
  if (!gift) return null;
  const copy = structuredClone(gift);
  copy.musicTrackId ??= null;
  copy.musicR2Key ??= null;
  return copy;
}

/** Fields wiped when a paid gift reaches the end of its retention period. */
export function scrubbed(now: Date): Partial<GiftRecord> {
  return {
    status: "expired",
    senderName: "",
    recipientName: "",
    message: "",
    finalQuestion: null,
    sinceDate: null,
    musicTrackId: null,
    musicR2Key: null,
    answer: null,
    updatedAt: now.toISOString(),
  };
}
