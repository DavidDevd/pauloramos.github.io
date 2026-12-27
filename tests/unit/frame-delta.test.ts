import { describe, expect, it } from "vitest";

import { frameDelta } from "@/lib/frame-delta";

describe("frameDelta", () => {
  it("converts milliseconds to seconds", () => {
    expect(frameDelta(1016, 1000)).toBeCloseTo(0.016);
  });

  it("never goes back in time when a frame started before the clock reading", () => {
    // Measured on a slow first frame: the timestamp was 2.45 s in the past.
    expect(frameDelta(1000, 3450)).toBe(0);
    const ease = 1 - Math.exp(-frameDelta(1000, 3450) * 7);
    expect(ease).toBeGreaterThanOrEqual(0);
    expect(ease).toBeLessThanOrEqual(1);
  });

  it("caps long pauses", () => {
    expect(frameDelta(60_000, 0)).toBe(0.05);
  });
});
