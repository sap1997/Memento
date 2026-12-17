import "server-only";
import { createClient, type PostgrestError, type SupabaseClient } from "@supabase/supabase-js";
import type { GiftStatus } from "@/lib/gift-types";
import type { MusicTrackId } from "@/lib/music";
import type { OccasionId, RevealStyle } from "@/lib/occasions";
import type { PackageId } from "@/lib/packages";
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

function aggregateSiteVisits(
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

interface GiftRow {
  id: string;
  public_id: string;
  edit_token_hash: string;
  occasion: OccasionId;
  package: PackageId;
  reveal_style: RevealStyle;
  sender_name: string;
  recipient_name: string;
  message: string;
  final_question: string | null;
  since_date: string | null;
  unlock_at: string | null;
  music_track_id: MusicTrackId | null;
  music_r2_key: string | null;
  status: GiftStatus;
  payment_id: string | null;
  razorpay_order_id: string | null;
  amount_paise: number;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  expires_at: string;
  view_count: number;
  opened_at: string | null;
  answer: "yes" | "no" | null;
}

interface PhotoRow {
  id: string;
  gift_id: string;
  r2_key: string;
  width: number;
  height: number;
  position: number;
  created_at: string;
}

const iso = (value: string | null) => (value === null ? null : new Date(value).toISOString());

function toGift(row: GiftRow): GiftRecord {
  return {
    id: row.id,
    publicId: row.public_id,
    editTokenHash: row.edit_token_hash,
    occasion: row.occasion,
    package: row.package,
    revealStyle: row.reveal_style,
    senderName: row.sender_name,
    recipientName: row.recipient_name,
    message: row.message,
    finalQuestion: row.final_question,
    sinceDate: row.since_date,
    unlockAt: iso(row.unlock_at),
    musicTrackId: row.music_track_id ?? null,
    musicR2Key: row.music_r2_key ?? null,
    status: row.status,
    paymentId: row.payment_id,
    razorpayOrderId: row.razorpay_order_id,
    amountPaise: row.amount_paise,
    createdAt: iso(row.created_at)!,
    updatedAt: iso(row.updated_at)!,
    paidAt: iso(row.paid_at),
    expiresAt: iso(row.expires_at)!,
    viewCount: row.view_count,
    openedAt: iso(row.opened_at),
    answer: row.answer,
  };
}

function toPhoto(row: PhotoRow): PhotoRecord {
  return {
    id: row.id,
    giftId: row.gift_id,
    r2Key: row.r2_key,
    width: row.width,
    height: row.height,
    position: row.position,
    createdAt: iso(row.created_at)!,
  };
}

function contentRow(content: GiftContent) {
  return {
    occasion: content.occasion,
    package: content.package,
    reveal_style: content.revealStyle,
    sender_name: content.senderName,
    recipient_name: content.recipientName,
    message: content.message,
    final_question: content.finalQuestion,
    since_date: content.sinceDate,
    unlock_at: content.unlockAt,
    music_track_id: content.musicTrackId,
    amount_paise: content.amountPaise,
    ...(content.clearCustomMusic ? { music_r2_key: null } : {}),
  };
}

function check(error: PostgrestError | null): void {
  if (error) throw new Error(`Supabase error ${error.code}: ${error.message}`);
}

const EDITABLE: GiftStatus[] = ["draft", "pending_payment"];

export class SupabaseStore implements GiftStore {
  private readonly db: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.db = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { "x-application-name": "wishora-server" } },
    });
  }

  private async one(column: string, value: string): Promise<GiftRecord | null> {
    const { data, error } = await this.db.from("gifts").select("*").eq(column, value).maybeSingle<GiftRow>();
    check(error);
    return data ? toGift(data) : null;
  }

  async createGift(input: NewGift): Promise<GiftRecord> {
    const { data, error } = await this.db
      .from("gifts")
      .insert({
        ...contentRow(input),
        public_id: input.publicId,
        edit_token_hash: input.editTokenHash,
        expires_at: input.expiresAt,
      })
      .select("*")
      .single<GiftRow>();
    check(error);
    return toGift(data!);
  }

  getGiftByPublicId(publicId: string) {
    return this.one("public_id", publicId);
  }

  getGiftByOrderId(orderId: string) {
    return this.one("razorpay_order_id", orderId);
  }

  getGiftByPaymentId(paymentId: string) {
    return this.one("payment_id", paymentId);
  }

  async updateDraft(id: string, content: GiftContent): Promise<GiftRecord | null> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const { data: current, error } = await this.db
        .from("gifts")
        .select("amount_paise,status")
        .eq("id", id)
        .maybeSingle<Pick<GiftRow, "amount_paise" | "status">>();
      check(error);
      if (!current || !EDITABLE.includes(current.status)) return null;
      const priceChanged = current.amount_paise !== content.amountPaise;
      const { data, error: updateError } = await this.db
        .from("gifts")
        .update({
          ...contentRow(content),
          updated_at: new Date().toISOString(),
          ...(priceChanged ? { razorpay_order_id: null, status: "draft" } : {}),
        })
        .eq("id", id)
        .eq("amount_paise", current.amount_paise)
        .in("status", EDITABLE)
        .select("*")
        .maybeSingle<GiftRow>();
      check(updateError);
      if (data) return toGift(data);
    }
    return null;
  }

  async setOrder(id: string, orderId: string, amountPaise: number): Promise<GiftRecord | null> {
    const { data, error } = await this.db
      .from("gifts")
      .update({ razorpay_order_id: orderId, status: "pending_payment", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("amount_paise", amountPaise)
      .in("status", EDITABLE)
      .select("*")
      .maybeSingle<GiftRow>();
    check(error);
    return data ? toGift(data) : null;
  }

  async markPaid(input: { orderId: string; paymentId: string; amountPaise: number; retentionDays: number }): Promise<MarkPaidResult> {
    const { data, error } = await this.db.rpc("wishora_mark_gift_paid", {
      p_order_id: input.orderId,
      p_payment_id: input.paymentId,
      p_amount_paise: input.amountPaise,
      p_retention_days: input.retentionDays,
    });
    if (error?.code === "23505") return "duplicate";
    check(error);
    return data as MarkPaidResult;
  }

  async deleteGift(id: string): Promise<string[]> {
    const gift = await this.one("id", id);
    const photos = await this.listPhotos(id);
    const { error } = await this.db.from("gifts").delete().eq("id", id);
    check(error);
    const keys = photos.map((p) => p.r2Key);
    if (gift?.musicR2Key) keys.push(gift.musicR2Key);
    return keys;
  }

  async listPhotos(giftId: string): Promise<PhotoRecord[]> {
    const { data, error } = await this.db
      .from("gift_photos")
      .select("*")
      .eq("gift_id", giftId)
      .order("position", { ascending: true })
      .returns<PhotoRow[]>();
    check(error);
    return (data ?? []).map(toPhoto);
  }

  async addPhoto(input: { giftId: string; photoId: string; r2Key: string; width: number; height: number; maxPhotos: number }): Promise<AddPhotoResult> {
    const { data, error } = await this.db.rpc("wishora_add_photo", {
      p_gift_id: input.giftId,
      p_photo_id: input.photoId,
      p_r2_key: input.r2Key,
      p_width: input.width,
      p_height: input.height,
      p_max_photos: input.maxPhotos,
    });
    if (error?.code === "23505") {
      const same = (await this.listPhotos(input.giftId)).find((p) => p.id === input.photoId);
      if (same) return { result: "added", photo: same };
    }
    check(error);
    const row = (data as { result: string; photo_position: number | null }[] | null)?.[0];
    if (row?.result === "added" && row.photo_position !== null) {
      return {
        result: "added",
        photo: {
          id: input.photoId,
          giftId: input.giftId,
          r2Key: input.r2Key,
          width: input.width,
          height: input.height,
          position: row.photo_position,
          createdAt: new Date().toISOString(),
        },
      };
    }
    const result = row?.result;
    return { result: result === "limit" || result === "not_editable" ? result : "not_found" };
  }

  async deletePhoto(giftId: string, photoId: string): Promise<PhotoRecord | null> {
    const { data, error } = await this.db
      .from("gift_photos")
      .delete()
      .eq("gift_id", giftId)
      .eq("id", photoId)
      .select("*")
      .maybeSingle<PhotoRow>();
    check(error);
    return data ? toPhoto(data) : null;
  }

  async setCustomMusic(giftId: string, r2Key: string | null, allowed: boolean) {
    const current = await this.one("id", giftId);
    if (!current) return { result: "not_found" as SetMusicResult, previousKey: null };
    if (!EDITABLE.includes(current.status)) return { result: "not_editable" as SetMusicResult, previousKey: null };
    if (r2Key !== null && !allowed) return { result: "not_allowed" as SetMusicResult, previousKey: null };
    const previousKey = current.musicR2Key;
    const { data, error } = await this.db
      .from("gifts")
      .update({
        music_r2_key: r2Key,
        ...(r2Key ? { music_track_id: null } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", giftId)
      .in("status", EDITABLE)
      .select("id")
      .maybeSingle();
    check(error);
    if (!data) return { result: "not_editable" as SetMusicResult, previousKey: null };
    return { result: (r2Key ? "set" : "cleared") as SetMusicResult, previousKey };
  }

  async claimWebhookEvent(eventId: string, eventType: string): Promise<boolean> {
    const { error } = await this.db.from("webhook_events").insert({ event_id: eventId, event_type: eventType });
    if (error?.code === "23505") return false;
    check(error);
    return true;
  }

  async hasWebhookEvent(eventId: string): Promise<boolean> {
    const { data, error } = await this.db.from("webhook_events").select("event_id").eq("event_id", eventId).maybeSingle();
    check(error);
    return data !== null;
  }

  async recordPaymentEvent(event: PaymentEvent): Promise<void> {
    const { error } = await this.db.from("payment_events").insert({
      gift_id: event.giftId,
      razorpay_order_id: event.orderId,
      razorpay_payment_id: event.paymentId,
      event: event.event,
      amount_paise: event.amountPaise,
      detail: event.detail ?? {},
    });
    check(error);
  }

  async recordView(giftId: string, visitorHash: string, day: string): Promise<boolean> {
    const { data, error } = await this.db.rpc("wishora_record_view", {
      p_gift_id: giftId,
      p_visitor_hash: visitorHash,
      p_day: day,
    });
    check(error);
    return data === true;
  }

  async markOpened(giftId: string): Promise<boolean> {
    const { data, error } = await this.db
      .from("gifts")
      .update({ opened_at: new Date().toISOString() })
      .eq("id", giftId)
      .is("opened_at", null)
      .select("id");
    check(error);
    return (data?.length ?? 0) > 0;
  }

  async setAnswer(giftId: string, answer: "yes" | "no"): Promise<void> {
    const { error } = await this.db.from("gifts").update({ answer }).eq("id", giftId).eq("status", "paid");
    check(error);
  }

  async recordAnalytics(name: AnalyticsEventName, giftId: string | null, props: AnalyticsProps): Promise<void> {
    const { error } = await this.db.from("analytics_events").insert({ name, gift_id: giftId, props });
    check(error);
  }

  async countAnalytics(name: AnalyticsEventName, giftId: string): Promise<number> {
    const { count, error } = await this.db
      .from("analytics_events")
      .select("id", { count: "exact", head: true })
      .eq("name", name)
      .eq("gift_id", giftId);
    check(error);
    return count ?? 0;
  }

  async recordSiteVisit(visitorHash: string, day: string, path: string): Promise<boolean> {
    const { data, error } = await this.db.rpc("wishora_record_site_visit", {
      p_visitor_hash: visitorHash,
      p_day: day,
      p_path: path,
    });
    check(error);
    return data === true;
  }

  async siteVisitStats(now = new Date()): Promise<SiteVisitStats> {
    const today = now.toISOString().slice(0, 10);
    const last7 = new Date(now);
    last7.setUTCDate(last7.getUTCDate() - 6);
    const last7Day = last7.toISOString().slice(0, 10);

    const [{ data: visits, error: visitError }, giftViews, giftOpens] = await Promise.all([
      this.db.from("site_visits").select("visitor_hash, day, path"),
      this.countAnalyticsName("gift_viewed"),
      this.countAnalyticsName("gift_opened"),
    ]);
    check(visitError);

    const rows = (visits ?? []).map((row) => ({
      visitorHash: String(row.visitor_hash),
      day: String(row.day).slice(0, 10),
      path: String(row.path),
    }));

    return {
      today: aggregateSiteVisits(rows, today),
      last7Days: aggregateSiteVisits(rows, last7Day),
      allTime: aggregateSiteVisits(rows, null),
      giftViews,
      giftOpens,
    };
  }

  private async countAnalyticsName(name: AnalyticsEventName): Promise<number> {
    const { count, error } = await this.db
      .from("analytics_events")
      .select("id", { count: "exact", head: true })
      .eq("name", name);
    check(error);
    return count ?? 0;
  }

  async rateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
    const { data, error } = await this.db.rpc("wishora_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    check(error);
    const row = (data as { allowed: boolean; remaining: number; reset_at: string }[] | null)?.[0];
    if (!row) throw new Error("Rate limiter returned no result.");
    return { allowed: row.allowed, remaining: row.remaining, resetAt: new Date(row.reset_at).toISOString() };
  }

  async cleanup(now: Date): Promise<CleanupResult> {
    const at = now.toISOString();
    const photoKeys: string[] = [];

    const collectMedia = async (ids: string[]) => {
      if (ids.length === 0) return;
      const { data, error } = await this.db.from("gift_photos").select("r2_key").in("gift_id", ids).returns<{ r2_key: string }[]>();
      check(error);
      for (const row of data ?? []) photoKeys.push(row.r2_key);
      const { data: audio, error: audioError } = await this.db
        .from("gifts")
        .select("music_r2_key")
        .in("id", ids)
        .not("music_r2_key", "is", null)
        .returns<{ music_r2_key: string }[]>();
      check(audioError);
      for (const row of audio ?? []) photoKeys.push(row.music_r2_key);
    };

    const { data: drafts, error: draftError } = await this.db
      .from("gifts")
      .select("id")
      .in("status", EDITABLE)
      .lte("expires_at", at)
      .limit(500)
      .returns<{ id: string }[]>();
    check(draftError);
    const draftIds = (drafts ?? []).map((d) => d.id);
    await collectMedia(draftIds);
    if (draftIds.length) check((await this.db.from("gifts").delete().in("id", draftIds)).error);

    const { data: expired, error: expiredError } = await this.db
      .from("gifts")
      .select("id")
      .eq("status", "paid")
      .lte("expires_at", at)
      .limit(500)
      .returns<{ id: string }[]>();
    check(expiredError);
    const expiredIds = (expired ?? []).map((g) => g.id);
    await collectMedia(expiredIds);
    if (expiredIds.length) {
      check((await this.db.from("gift_photos").delete().in("gift_id", expiredIds)).error);
      check(
        (
          await this.db
            .from("gifts")
            .update({
              status: "expired",
              sender_name: "",
              recipient_name: "",
              message: "",
              final_question: null,
              since_date: null,
              music_track_id: null,
              music_r2_key: null,
              answer: null,
              updated_at: at,
            })
            .in("id", expiredIds)
        ).error,
      );
    }

    check((await this.db.from("rate_limits").delete().lte("reset_at", at)).error);
    const cutoff = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10);
    check((await this.db.from("gift_views").delete().lt("day", cutoff)).error);

    return { draftsDeleted: draftIds.length, giftsExpired: expiredIds.length, photoKeys };
  }
}
