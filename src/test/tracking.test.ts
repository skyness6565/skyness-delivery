import { describe, expect, it } from "vitest";

import { trackingNumberSchema } from "@/lib/tracking";

describe("tracking number validation", () => {
  it("normalizes a valid tracking number before lookup", () => {
    expect(trackingNumberSchema.parse(" sky-284731 ")).toBe("SKY-284731");
  });

  it("rejects a tracking number without six digits", () => {
    expect(trackingNumberSchema.safeParse("SKY-123").success).toBe(false);
  });
});
