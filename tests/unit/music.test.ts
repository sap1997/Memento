import { describe, expect, it } from "vitest";
import { allowsAmbientMusic, allowsCustomMusic, checkGiftRules } from "@/lib/gift-schema";
import {
  MUSIC_TRACK_IDS,
  MUSIC_TRACK_LIST,
  defaultMusicTrackId,
  isMusicTrackId,
} from "@/lib/music";

describe("music catalogue", () => {
  it("has unique ids, titles and sources", () => {
    expect(MUSIC_TRACK_LIST).toHaveLength(MUSIC_TRACK_IDS.length);
    expect(new Set(MUSIC_TRACK_LIST.map((t) => t.id)).size).toBe(MUSIC_TRACK_IDS.length);
    expect(new Set(MUSIC_TRACK_LIST.map((t) => t.title)).size).toBe(MUSIC_TRACK_IDS.length);
    expect(new Set(MUSIC_TRACK_LIST.map((t) => t.src)).size).toBe(MUSIC_TRACK_IDS.length);
    for (const track of MUSIC_TRACK_LIST) {
      expect(track.src.startsWith("/music/")).toBe(true);
    }
  });

  it("guards track ids and suggests by occasion", () => {
    expect(isMusicTrackId("soft-piano")).toBe(true);
    expect(isMusicTrackId("nope")).toBe(false);
    expect(defaultMusicTrackId("christmas")).toBe("festive-glow");
    expect(defaultMusicTrackId("new-year")).toBe("midnight-sparkle");
  });
});

describe("package music limits", () => {
  it("gates ambient and custom music by tier", () => {
    expect(allowsAmbientMusic("mini")).toBe(false);
    expect(allowsAmbientMusic("premium")).toBe(true);
    expect(allowsCustomMusic("premium")).toBe(false);
    expect(allowsCustomMusic("ultimate")).toBe(true);
  });

  it("rejects curated music on Mini and custom music outside Ultimate", () => {
    const base = {
      occasion: "birthday" as const,
      package: "mini" as const,
      revealStyle: "gift" as const,
      senderName: "A",
      recipientName: "B",
      message: "Hello there friend",
      musicTrackId: "soft-piano" as const,
    };
    expect(checkGiftRules(base, { now: new Date() }).some((i) => i.path === "musicTrackId")).toBe(true);
    expect(
      checkGiftRules(
        { ...base, package: "premium", musicTrackId: null },
        { now: new Date(), hasCustomMusic: true },
      ).some((i) => i.path === "musicTrackId"),
    ).toBe(true);
    expect(checkGiftRules({ ...base, package: "premium" }, { now: new Date() })).toEqual([]);
  });
});
