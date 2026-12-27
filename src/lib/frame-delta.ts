/**
 * Seconds between two animation frames, always within [0, max].
 *
 * A frame's timestamp marks when the browser started it, which can be seconds
 * before `performance.now()` if the main thread was busy (compiling shaders,
 * for example). An unclamped negative delta turns exponential easing into
 * exponential growth and throws the scene off screen.
 */
export function frameDelta(now: number, last: number, max = 0.05): number {
  return Math.min(max, Math.max(0, (now - last) / 1000));
}
