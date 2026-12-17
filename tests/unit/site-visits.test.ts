import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "@/lib/server/store/local";
import { normalizeVisitPath } from "@/lib/server/site-visits";

describe("normalizeVisitPath", () => {
  it("accepts normal site paths", () => {
    expect(normalizeVisitPath("/")).toBe("/");
    expect(normalizeVisitPath("/create")).toBe("/create");
    expect(normalizeVisitPath("/blog/hello-world")).toBe("/blog/hello-world");
  });

  it("strips a trailing slash", () => {
    expect(normalizeVisitPath("/create/")).toBe("/create");
  });

  it("rejects admin, api and gift flows", () => {
    expect(normalizeVisitPath("/admin/stats")).toBeNull();
    expect(normalizeVisitPath("/api/site-visit")).toBeNull();
    expect(normalizeVisitPath("/g/abc")).toBeNull();
    expect(normalizeVisitPath("/s/abc")).toBeNull();
  });
});

describe("LocalStore site visits", () => {
  let dir: string;
  let store: LocalStore;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "wishora-site-"));
    store = new LocalStore(dir);
  });

  afterEach(async () => {
    // file cleanup left to OS temp
  });

  it("dedupes visitor+day+path and reports stats", async () => {
    expect(await store.recordSiteVisit("a".repeat(64), "2026-12-17", "/")).toBe(true);
    expect(await store.recordSiteVisit("a".repeat(64), "2026-12-17", "/")).toBe(false);
    expect(await store.recordSiteVisit("a".repeat(64), "2026-12-17", "/create")).toBe(true);
    expect(await store.recordSiteVisit("b".repeat(64), "2026-12-17", "/")).toBe(true);

    const stats = await store.siteVisitStats(new Date("2026-12-17T12:00:00Z"));
    expect(stats.today.pageviews).toBe(3);
    expect(stats.today.uniqueVisitors).toBe(2);
    expect(stats.today.topPaths[0]).toEqual({ path: "/", views: 2 });
  });
});
