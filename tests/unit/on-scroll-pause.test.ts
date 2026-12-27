import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { onScrollPause } from "@/lib/on-scroll-pause";

describe("onScrollPause", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs straight away on a page that is not scrolling", () => {
    const callback = vi.fn();
    onScrollPause(callback, 180, new EventTarget());
    vi.advanceTimersByTime(180);
    expect(callback).toHaveBeenCalledOnce();
  });

  it("waits for as long as the visitor keeps scrolling", () => {
    const page = new EventTarget();
    const callback = vi.fn();
    onScrollPause(callback, 180, page);
    for (let i = 0; i < 20; i += 1) {
      vi.advanceTimersByTime(100);
      page.dispatchEvent(new Event("scroll"));
    }
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(180);
    expect(callback).toHaveBeenCalledOnce();
  });

  it("runs only once, however much the page scrolls afterwards", () => {
    const page = new EventTarget();
    const callback = vi.fn();
    onScrollPause(callback, 180, page);
    vi.advanceTimersByTime(180);
    page.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledOnce();
  });

  it("can be cancelled when the visitor moves on", () => {
    const page = new EventTarget();
    const callback = vi.fn();
    const cancel = onScrollPause(callback, 180, page);
    page.dispatchEvent(new Event("scroll"));
    cancel();
    vi.advanceTimersByTime(1000);
    expect(callback).not.toHaveBeenCalled();
  });
});
