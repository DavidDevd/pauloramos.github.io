import { describe, expect, it } from "vitest";

import { scrollForStep, stepFromScroll } from "@/lib/scroll-steps";

const track = { distance: 3600, steps: 6 };

describe("scroll steps", () => {
  it("round-trips every step through its scroll position", () => {
    for (let step = 0; step <= track.steps; step += 1) {
      const scrolled = scrollForStep(step, track);
      expect(stepFromScroll({ ...track, scrolled })).toBe(step);
    }
  });

  it("switches halfway between two steps", () => {
    expect(stepFromScroll({ ...track, scrolled: 299 })).toBe(0);
    expect(stepFromScroll({ ...track, scrolled: 301 })).toBe(1);
  });

  it("clamps above and below the track", () => {
    expect(stepFromScroll({ ...track, scrolled: -500 })).toBe(0);
    expect(stepFromScroll({ ...track, scrolled: 99999 })).toBe(6);
    expect(scrollForStep(40, track)).toBe(3600);
  });

  it("stays on the first step before layout has a size", () => {
    expect(stepFromScroll({ scrolled: 10, distance: 0, steps: 6 })).toBe(0);
    expect(scrollForStep(3, { distance: 0, steps: 6 })).toBe(0);
  });
});
