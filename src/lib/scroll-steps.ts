/**
 * Maps native scroll to the discrete states of the pinned studio stage:
 * 0 is the studio portrait, 1..steps are the project screens.
 */
export type ScrollTrack = {
  /** Pixels scrolled past the top of the track (negative above it). */
  readonly scrolled: number;
  /** Total scrollable distance while the stage is pinned. */
  readonly distance: number;
  /** Number of states after the first one. */
  readonly steps: number;
};

export function stepFromScroll({
  scrolled,
  distance,
  steps,
}: ScrollTrack): number {
  if (steps <= 0 || distance <= 0) return 0;
  const step = Math.round((scrolled / distance) * steps);
  return Math.min(steps, Math.max(0, step));
}

export function scrollForStep(
  step: number,
  { distance, steps }: Omit<ScrollTrack, "scrolled">,
): number {
  if (steps <= 0 || distance <= 0) return 0;
  return (Math.min(steps, Math.max(0, step)) / steps) * distance;
}
