// Easing curves and "where is this at time t" helpers for the fight.
type Ease = (p: number) => number;
export const linear: Ease = (p) => p;
export const in1: Ease = (p) => p * p;
export const out1: Ease = (p) => 1 - (1 - p) ** 2;
export const in2: Ease = (p) => p ** 3;
export const out2: Ease = (p) => 1 - (1 - p) ** 3;
export const sine: Ease = (p) => (1 - Math.cos(Math.PI * p)) / 2;
export const back =
  (s: number): Ease =>
  (p) =>
    (p - 1) ** 2 * ((s + 1) * (p - 1) + s) + 1;
export const elastic: Ease = (p) =>
  p === 1 ? 1 : 2 ** (-10 * p) * Math.sin((p - 0.1) * 5 * Math.PI) + 1;

/** The value at time t of a move from one number to another. */
export function tween(
  t: number,
  start: number,
  duration: number,
  from: number,
  to: number,
  ease: Ease = out1,
) {
  const p = Math.min(Math.max((t - start) / duration, 0), 1);
  return from + (to - from) * ease(p);
}

/** Back and forth between two numbers, one leg at a time. */
export function shake(
  t: number,
  start: number,
  leg: number,
  from: number,
  to: number,
  ease: Ease,
) {
  const n = Math.floor((t - start) / leg);
  const p = (t - start) / leg - n;
  return from + (to - from) * ease(n % 2 ? 1 - p : p);
}

/** Which of the start times t has most recently passed. */
export const step = (t: number, starts: number[]) =>
  starts.filter((x) => t >= x).length - 1;
