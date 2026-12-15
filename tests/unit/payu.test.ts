import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildPayuCheckoutFields,
  paiseToPayuAmount,
  payuAmountToPaise,
  payuRequestHash,
  payuRequestHashWithSalt,
  payuResponseHash,
  sanitizePayuProductInfo,
  verifyPayuCallback,
  type PayuCredentials,
} from "@/lib/server/payments/payu";

const creds: PayuCredentials = { key: "gtKFFx", salt: "eCwWELxi", mode: "test" };

const sha512 = (value: string) => createHash("sha512").update(value, "utf8").digest("hex");

describe("PayU amounts", () => {
  it("round-trips paise through the two-decimal INR string", () => {
    expect(paiseToPayuAmount(4900)).toBe("49.00");
    expect(paiseToPayuAmount(19900)).toBe("199.00");
    expect(payuAmountToPaise("49.00")).toBe(4900);
    expect(payuAmountToPaise("199")).toBe(19900);
  });

  it("rejects invalid amounts", () => {
    expect(() => paiseToPayuAmount(0)).toThrow();
    expect(() => paiseToPayuAmount(12.5)).toThrow();
    expect(() => payuAmountToPaise("0")).toThrow();
    expect(() => payuAmountToPaise("abc")).toThrow();
  });
});

describe("PayU hashes", () => {
  it("matches the documented forward hash sequence", () => {
    const fields = {
      txnid: "wabc123",
      amount: "49.00",
      productinfo: "Classic · Birthday surprise",
      firstname: "Alex",
      email: "gift.testid@pay.wishora.in",
      udf1: "testidtestidtest",
      udf2: "",
      udf3: "",
      udf4: "",
      udf5: "",
    };
    const expected = sha512(
      [
        creds.key,
        fields.txnid,
        fields.amount,
        fields.productinfo,
        fields.firstname,
        fields.email,
        fields.udf1,
        fields.udf2,
        fields.udf3,
        fields.udf4,
        fields.udf5,
      ].join("|") +
        "||||||" +
        creds.salt,
    );
    expect(payuRequestHashWithSalt(creds.key, creds.salt, fields)).toBe(expected);
    expect(payuRequestHash(creds, fields)).toBe(expected);
  });

  it("verifies reverse hashes case-insensitively", () => {
    const payload = {
      status: "success",
      udf1: "publicidpublicid",
      udf2: "",
      udf3: "",
      udf4: "",
      udf5: "",
      email: "gift.publicidpublicid@pay.wishora.in",
      firstname: "Alex",
      productinfo: "Classic",
      amount: "49.00",
      txnid: "wdeadbeef",
    };
    const hash = payuResponseHash(creds, payload);
    expect(
      verifyPayuCallback(creds, {
        ...payload,
        hash: hash.toUpperCase(),
        mihpayid: "403993715519361081",
        phone: "9999999999",
      }),
    ).toBe(true);
    expect(
      verifyPayuCallback(creds, {
        ...payload,
        hash: "0".repeat(128),
        mihpayid: "403993715519361081",
      }),
    ).toBe(false);
  });

  it("builds checkout fields with a stable hash and publicId in udf1", () => {
    const fields = buildPayuCheckoutFields({
      creds,
      txnid: "wtxn001",
      amountPaise: 4900,
      productinfo: "Classic · Birthday surprise",
      firstname: "Alex!",
      publicId: "abcdefghijklmnop",
      surl: "https://wishora.in/api/payments/payu/return",
      furl: "https://wishora.in/api/payments/payu/return",
    });
    expect(fields.amount).toBe("49.00");
    expect(fields.udf1).toBe("abcdefghijklmnop");
    expect(fields.email).toBe("test@payu.in");
    expect(fields.productinfo).toBe("Classic - Birthday surprise");
    expect(fields.firstname).toBe("Alex");
    expect(fields.hash).toMatch(/^[a-f0-9]{128}$/);
    expect(fields.hash).toBe(payuRequestHash(creds, fields));
    expect(fields.surl).toContain("/api/payments/payu/return");
  });

  it("sanitizes productinfo for PayU", () => {
    expect(sanitizePayuProductInfo("Mini · Congratulations surprise")).toBe("Mini - Congratulations surprise");
  });

  it("posts plain hex by default and dual JSON when Salt V2 is set", () => {
    const fields = {
      txnid: "wtxn002",
      amount: "49.00",
      productinfo: "Mini - Friendship surprise",
      firstname: "ee",
      email: "test@payu.in",
      udf1: "abcdefghijklmnop",
      udf2: "",
      udf3: "",
      udf4: "",
      udf5: "",
    };
    const single = payuRequestHash(creds, fields);
    expect(single).toMatch(/^[a-f0-9]{128}$/);

    const dual: PayuCredentials = { ...creds, saltV2: "saltV2valuexxxxxxxxxxxxxx" };
    const parsed = JSON.parse(payuRequestHash(dual, fields)) as { v1: string; v2: string };
    expect(parsed.v1).toBe(single);
    expect(parsed.v2).not.toBe(parsed.v1);
  });
});
