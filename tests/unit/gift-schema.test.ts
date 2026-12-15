import { describe, expect, it } from "vitest";
import {
  allowsFinalQuestion,
  allowsScheduledUnlock,
  allowsSinceDate,
  fieldErrorsFrom,
  giftInputSchema,
  LIMITS,
  messageSchema,
} from "@/lib/gift-schema";
import { charLength, cleanLine, cleanMultiline } from "@/lib/text";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const base = {
  occasion: "birthday",
  package: "premium",
  revealStyle: "gift",
  senderName: "Arjun",
  recipientName: "Riya",
  message: "Happy birthday!",
};

function errors(input: Record<string, unknown>) {
  const result = giftInputSchema(NOW).safeParse(input);
  return result.success ? {} : fieldErrorsFrom(result.error);
}

describe("text cleaning", () => {
  it("removes control, zero-width and bidi override characters", () => {
    expect(cleanLine("  Ri\u200Bya\u202E \u0007 ")).toBe("Riya");
    expect(cleanMultiline("Line one  \r\n\r\n\r\n\r\nLine\u0000 two")).toBe("Line one\n\nLine two");
  });

  it("normalises to NFC", () => {
    expect(cleanLine("Cafe\u0301")).toBe("Caf\u00e9");
  });

  it("counts code points, not UTF-16 units", () => {
    expect(charLength("🎂🎉")).toBe(2);
    expect("🎂🎉".length).toBe(4);
  });
});

describe("message validation", () => {
  it("accepts exactly 400 characters, including emoji", () => {
    expect(messageSchema.safeParse("🎂".repeat(LIMITS.message)).success).toBe(true);
    expect(messageSchema.safeParse("a".repeat(LIMITS.message)).success).toBe(true);
  });

  it("rejects 401 characters and blank messages", () => {
    expect(messageSchema.safeParse("🎂".repeat(LIMITS.message + 1)).success).toBe(false);
    expect(messageSchema.safeParse(" \n\u200B ").success).toBe(false);
  });

  it("keeps markup as plain text", () => {
    const parsed = messageSchema.parse("<img src=x onerror=alert(1)>");
    expect(parsed).toBe("<img src=x onerror=alert(1)>");
  });
});

describe("gift input rules", () => {
  it("accepts a valid gift", () => {
    expect(errors(base)).toEqual({});
  });

  it("requires names and validates lengths", () => {
    expect(errors({ ...base, senderName: "" }).senderName).toBeDefined();
    expect(errors({ ...base, recipientName: "x".repeat(41) }).recipientName).toBeDefined();
  });

  it("rejects unknown occasions and packages", () => {
    expect(errors({ ...base, occasion: "halloween" }).occasion).toBeDefined();
    expect(errors({ ...base, package: "free" }).package).toBeDefined();
  });

  it("only allows a final question with the letter reveal", () => {
    expect(allowsFinalQuestion("letter")).toBe(true);
    expect(allowsFinalQuestion("gift")).toBe(false);
    expect(errors({ ...base, finalQuestion: "Will you marry me?" }).finalQuestion).toBeDefined();
    expect(errors({ ...base, revealStyle: "letter", finalQuestion: "Will you marry me?" })).toEqual({});
    expect(errors({ ...base, revealStyle: "letter", finalQuestion: "Hi" }).finalQuestion).toBeDefined();
  });

  it("only allows a since date for relationship occasions on Premium and Ultimate", () => {
    expect(allowsSinceDate("anniversary", "premium")).toBe(true);
    expect(allowsSinceDate("anniversary", "mini")).toBe(false);
    expect(allowsSinceDate("birthday", "ultimate")).toBe(false);
    expect(errors({ ...base, sinceDate: "2020-01-01" }).sinceDate).toBeDefined();
    expect(errors({ ...base, occasion: "anniversary", sinceDate: "2020-01-01" })).toEqual({});
    expect(errors({ ...base, occasion: "anniversary", sinceDate: "2026-12-25" }).sinceDate).toMatch(/future/);
    expect(errors({ ...base, occasion: "anniversary", sinceDate: "2020-02-30" }).sinceDate).toBeDefined();
  });

  it("only allows a scheduled unlock on Ultimate, within range", () => {
    expect(allowsScheduledUnlock("ultimate")).toBe(true);
    expect(allowsScheduledUnlock("premium")).toBe(false);
    const inADay = new Date(NOW.getTime() + 86_400_000).toISOString();
    expect(errors({ ...base, unlockAt: inADay }).unlockAt).toMatch(/Ultimate/);
    const ultimate = { ...base, package: "ultimate" };
    expect(errors({ ...ultimate, unlockAt: inADay })).toEqual({});
    expect(errors({ ...ultimate, unlockAt: new Date(NOW.getTime() + 60_000).toISOString() }).unlockAt).toMatch(/minutes/);
    expect(errors({ ...ultimate, unlockAt: new Date(NOW.getTime() + 400 * 86_400_000).toISOString() }).unlockAt).toMatch(/year/);
    expect(errors({ ...ultimate, unlockAt: "tomorrow" }).unlockAt).toBeDefined();
  });

  it("never accepts a price from the client", () => {
    const parsed = giftInputSchema(NOW).parse({ ...base, amountPaise: 1, price: 0 });
    expect(parsed).not.toHaveProperty("amountPaise");
    expect(parsed).not.toHaveProperty("price");
  });
});
