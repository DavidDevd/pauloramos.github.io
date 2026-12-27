import { afterEach, describe, expect, it, vi } from "vitest";

import { watchVisibility } from "@/lib/watch-visibility";

type Deliver = (entries: { isIntersecting: boolean }[]) => void;

function watch(rootMargin?: string) {
  const observer = { deliver: (() => undefined) as Deliver, margin: "" };
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: Deliver, options: { rootMargin: string }) {
        observer.deliver = callback;
        observer.margin = options.rootMargin;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  const onChange = vi.fn();
  const stop = watchVisibility({} as Element, onChange, rootMargin);
  const deliver = (...visible: boolean[]) =>
    observer.deliver(visible.map((isIntersecting) => ({ isIntersecting })));
  return { deliver, disconnect, observer, onChange, stop };
}

describe("watchVisibility", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("believes the latest change when a busy page delivers several at once", () => {
    const { deliver, onChange } = watch();
    deliver(false, true);
    expect(onChange.mock.calls).toEqual([[true]]);
  });

  it("ignores an element the visitor has already scrolled past", () => {
    const { deliver, onChange } = watch();
    deliver(false, true, false);
    expect(onChange.mock.calls).toEqual([[false]]);
  });

  it("passes the margin on and stops when asked", () => {
    const { disconnect, observer, stop } = watch("700px 0px");
    expect(observer.margin).toBe("700px 0px");
    expect(disconnect).not.toHaveBeenCalled();
    stop();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
