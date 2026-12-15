import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS = path.resolve("supabase/migrations");
let db: PGlite;

async function insertGift(overrides: Record<string, string | number | null> = {}) {
  const values = {
    public_id: Math.random().toString(36).slice(2, 10).padEnd(16, "x"),
    edit_token_hash: "a".repeat(64),
    occasion: "birthday",
    package: "premium",
    reveal_style: "gift",
    sender_name: "Arjun",
    recipient_name: "Riya",
    message: "Happy birthday",
    amount_paise: 9900,
    expires_at: new Date(Date.now() + 864e5).toISOString(),
    ...overrides,
  };
  const keys = Object.keys(values);
  const res = await db.query<{ id: string }>(
    `insert into public.gifts (${keys.join(",")}) values (${keys.map((_, i) => `$${i + 1}`).join(",")}) returning id`,
    Object.values(values),
  );
  return res.rows[0]!.id;
}

beforeAll(async () => {
  db = new PGlite();
  // Roles that exist on every Supabase project.
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
  `);
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
}, 60_000);

describe("schema constraints", () => {
  it("rejects invalid content", async () => {
    await expect(insertGift({ message: "x".repeat(401) })).rejects.toThrow();
    await expect(insertGift({ package: "free" })).rejects.toThrow();
    await expect(insertGift({ public_id: "short" })).rejects.toThrow();
    await expect(insertGift({ unlock_at: new Date().toISOString() })).rejects.toThrow(/unlock_ultimate/);
    await expect(insertGift({ final_question: "Will you?" })).rejects.toThrow(/final_question_letter/);
    await expect(insertGift({ status: "paid" })).rejects.toThrow(/paid_has_payment/);
  });
});

describe("row level security", () => {
  it("denies anon and authenticated roles any access", async () => {
    await insertGift();
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      await expect(db.query("select * from public.gifts")).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from public.gift_photos")).rejects.toThrow(/permission denied/);
      await expect(db.query("select public.wishora_rate_limit('k', 1, 60)")).rejects.toThrow(/permission denied/);
      await db.exec("reset role");
    }
  });

  it("allows the service role", async () => {
    await db.exec("set role service_role");
    const res = await db.query<{ count: number }>("select count(*)::int as count from public.gifts");
    await db.exec("reset role");
    expect(res.rows[0]!.count).toBeGreaterThan(0);
  });
});

describe("wishora_mark_gift_paid", () => {
  it("marks paid exactly once and classifies repeats", async () => {
    const id = await insertGift({ status: "pending_payment", razorpay_order_id: "order_test_1" });
    const mark = async (payment: string, amount = 9900) =>
      (await db.query<{ r: string }>("select public.wishora_mark_gift_paid($1, $2, $3, 365) as r", ["order_test_1", payment, amount])).rows[0]!.r;

    expect(await mark("pay_a", 100)).toBe("amount_mismatch");
    expect(await mark("pay_a")).toBe("paid");
    expect(await mark("pay_a")).toBe("already_paid");
    expect(await mark("pay_b")).toBe("duplicate");
    expect((await db.query<{ r: string }>("select public.wishora_mark_gift_paid('order_nope', 'pay_c', 9900, 365) as r")).rows[0]!.r).toBe("not_found");

    const row = (await db.query<{ status: string; payment_id: string; paid_at: string | null; expires_at: string }>(
      "select status, payment_id, paid_at, expires_at from public.gifts where id = $1",
      [id],
    )).rows[0]!;
    expect(row.status).toBe("paid");
    expect(row.payment_id).toBe("pay_a");
    expect(new Date(row.expires_at).getTime()).toBeGreaterThan(Date.now() + 364 * 864e5);
  });

  it("extends retention from the unlock time for scheduled gifts", async () => {
    const unlock = new Date(Date.now() + 30 * 864e5);
    const id = await insertGift({ package: "ultimate", amount_paise: 19900, status: "pending_payment", razorpay_order_id: "order_test_2", unlock_at: unlock.toISOString() });
    await db.query("select public.wishora_mark_gift_paid('order_test_2', 'pay_sched', 19900, 365)");
    const row = (await db.query<{ expires_at: string }>("select expires_at from public.gifts where id = $1", [id])).rows[0]!;
    expect(new Date(row.expires_at).getTime()).toBeGreaterThan(unlock.getTime() + 364 * 864e5);
  });
});

describe("wishora_add_photo", () => {
  it("fills the lowest free slot and enforces the limit", async () => {
    const id = await insertGift({ package: "ultimate", amount_paise: 19900 });
    const add = async (n: number, max = 2) => {
      const photoId = `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
      const res = await db.query<{ result: string; photo_position: number | null }>(
        "select * from public.wishora_add_photo($1, $2, $3, 100, 100, $4)",
        [id, photoId, `gifts/${id}/${photoId}.webp`, max],
      );
      return res.rows[0]!;
    };
    expect(await add(1)).toEqual({ result: "added", photo_position: 0 });
    expect(await add(2)).toEqual({ result: "added", photo_position: 1 });
    expect((await add(3)).result).toBe("limit");
    await db.query("delete from public.gift_photos where gift_id = $1 and position = 0", [id]);
    expect(await add(4)).toEqual({ result: "added", photo_position: 0 });

    await db.query("update public.gifts set status = 'paid', payment_id = 'pay_photo', paid_at = now() where id = $1", [id]);
    expect((await add(5, 5)).result).toBe("not_editable");
  });

  it("rejects unsafe storage keys", async () => {
    const id = await insertGift();
    await expect(
      db.query("select * from public.wishora_add_photo($1, gen_random_uuid(), '../../secret', 100, 100, 1)", [id]),
    ).rejects.toThrow();
  });
});

describe("wishora_record_view and wishora_rate_limit", () => {
  it("counts a visitor once per day", async () => {
    const id = await insertGift();
    const view = async (hash: string, day: string) =>
      (await db.query<{ r: boolean }>("select public.wishora_record_view($1, $2, $3) as r", [id, hash, day])).rows[0]!.r;
    expect(await view("b".repeat(64), "2026-11-30")).toBe(true);
    expect(await view("b".repeat(64), "2026-11-30")).toBe(false);
    expect(await view("b".repeat(64), "2026-12-01")).toBe(true);
    expect(await view("c".repeat(64), "2026-11-30")).toBe(true);
    const row = (await db.query<{ view_count: number }>("select view_count from public.gifts where id = $1", [id])).rows[0]!;
    expect(row.view_count).toBe(3);
  });

  it("limits within a window", async () => {
    const hit = async () =>
      (await db.query<{ allowed: boolean; remaining: number }>("select allowed, remaining from public.wishora_rate_limit('test:key', 2, 60)")).rows[0]!;
    expect(await hit()).toEqual({ allowed: true, remaining: 1 });
    expect(await hit()).toEqual({ allowed: true, remaining: 0 });
    expect(await hit()).toEqual({ allowed: false, remaining: 0 });
  });
});

describe("cascades", () => {
  it("deletes photos and views with their gift", async () => {
    const id = await insertGift();
    await db.query("select * from public.wishora_add_photo($1, gen_random_uuid(), $2, 10, 10, 1)", [
      id,
      `gifts/${id}/11111111-1111-4111-8111-111111111111.webp`,
    ]);
    await db.query("select public.wishora_record_view($1, $2, '2026-11-30')", [id, "d".repeat(64)]);
    await db.query("delete from public.gifts where id = $1", [id]);
    const photos = await db.query<{ n: number }>("select count(*)::int as n from public.gift_photos where gift_id = $1", [id]);
    const views = await db.query<{ n: number }>("select count(*)::int as n from public.gift_views where gift_id = $1", [id]);
    expect(photos.rows[0]!.n + views.rows[0]!.n).toBe(0);
  });
});
