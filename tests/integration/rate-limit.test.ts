import { describe, expect, it } from "vitest";
import { POST as createRoute } from "@/app/api/gifts/route";
import { RATE_LIMITS } from "@/lib/server/rate-limit";
import { validGift } from "../support/fixtures";
import { call, setupLocalDrivers } from "./helpers";

setupLocalDrivers({ rateLimits: true });

describe("rate limiting", () => {
  it("limits gift creation per client", async () => {
    const { limit } = RATE_LIMITS.createGift;
    for (let i = 0; i < limit; i++) {
      expect((await call(createRoute, { method: "POST", body: validGift, ip: "203.0.113.99" })).status).toBe(201);
    }
    const blocked = await call(createRoute, { method: "POST", body: validGift, ip: "203.0.113.99" });
    expect(blocked.status).toBe(429);
    expect(blocked.json.error?.code).toBe("rate_limited");

    expect((await call(createRoute, { method: "POST", body: validGift, ip: "203.0.113.100" })).status).toBe(201);
  });
});
