import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidPublicId, newEditToken, newPublicId, sha256, verifyHmacHex } from "@/lib/server/crypto";
import {
  checkoutSignature,
  verifyCheckoutSignature,
  verifyWebhookSignature,
  webhookSignature,
} from "@/lib/server/payments/signatures";
import { signUploadToken, verifyUploadToken } from "@/lib/server/upload-token";

const independentHmac = (secret: string, value: string) => createHmac("sha256", secret).update(value).digest("hex");

describe("public IDs", () => {
  it("are 16 URL-safe characters and unique", () => {
    const ids = new Set(Array.from({ length: 2000 }, newPublicId));
    expect(ids.size).toBe(2000);
    for (const id of ids) {
      expect(id).toHaveLength(16);
      expect(isValidPublicId(id)).toBe(true);
    }
  });

  it("rejects anything else", () => {
    for (const bad of ["", "short", "a".repeat(17), "abc/def+ghi=jklm", "../../etc/passwd", "aaaaaaaaaaaaaaa%"]) {
      expect(isValidPublicId(bad)).toBe(false);
    }
  });
});

describe("edit tokens", () => {
  it("carry 256 bits and are stored only as a hash", () => {
    const token = newEditToken();
    expect(Buffer.from(token, "base64url")).toHaveLength(32);
    expect(sha256(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(sha256(token)).not.toContain(token);
  });
});

describe("Razorpay signatures", () => {
  const secret = "test_key_secret";

  it("match Razorpay's documented checkout scheme", () => {
    expect(checkoutSignature("order_1", "pay_1", secret)).toBe(independentHmac(secret, "order_1|pay_1"));
    expect(verifyCheckoutSignature("order_1", "pay_1", independentHmac(secret, "order_1|pay_1"), secret)).toBe(true);
  });

  it("reject swapped IDs, wrong secrets and malformed signatures", () => {
    const sig = independentHmac(secret, "order_1|pay_1");
    expect(verifyCheckoutSignature("order_2", "pay_1", sig, secret)).toBe(false);
    expect(verifyCheckoutSignature("order_1", "pay_1", sig, "other")).toBe(false);
    expect(verifyCheckoutSignature("order_1", "pay_1", "not-hex", secret)).toBe(false);
    expect(verifyCheckoutSignature("order_1", "pay_1", "", secret)).toBe(false);
  });

  it("verify webhooks over the exact raw body", () => {
    const body = '{"event":"payment.captured","payload":{}}';
    const sig = independentHmac("whsec", body);
    expect(webhookSignature(body, "whsec")).toBe(sig);
    expect(verifyWebhookSignature(body, sig, "whsec")).toBe(true);
    expect(verifyWebhookSignature(body, sig.toUpperCase(), "whsec")).toBe(true);
    expect(verifyWebhookSignature(`${body}\n`, sig, "whsec")).toBe(false);
    expect(verifyWebhookSignature(JSON.stringify(JSON.parse(body), null, 2), sig, "whsec")).toBe(false);
    expect(verifyWebhookSignature(body, null, "whsec")).toBe(false);
  });

  it("verifyHmacHex rejects length-mismatched input without throwing", () => {
    expect(verifyHmacHex("s", "v", "ab")).toBe(false);
  });
});

describe("upload tokens", () => {
  const claim = {
    g: "8f8e8d8c-1234-4abc-8def-001122334455",
    u: "0a0b0c0d-5678-4abc-9def-66778899aabb",
    t: "image/jpeg" as const,
    l: 123_456,
    e: Math.floor(Date.now() / 1000) + 600,
  };

  it("round-trip", () => {
    expect(verifyUploadToken(signUploadToken(claim, "s"), "s")).toEqual(claim);
  });

  it("reject tampering, other secrets and expiry", () => {
    const token = signUploadToken(claim, "s");
    const [body, sig] = token.split(".") as [string, string];
    const forged = Buffer.from(JSON.stringify({ ...claim, l: 99_999_999 })).toString("base64url");
    expect(verifyUploadToken(`${forged}.${sig}`, "s")).toBeNull();
    expect(verifyUploadToken(token, "other")).toBeNull();
    expect(verifyUploadToken(`${body}.${sig}.x`, "s")).toBeNull();
    expect(verifyUploadToken(token, "s", (claim.e + 1) * 1000)).toBeNull();
    expect(verifyUploadToken("garbage", "s")).toBeNull();
  });
});
