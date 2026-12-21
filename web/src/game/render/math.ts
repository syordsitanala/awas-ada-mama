export const TAU = Math.PI * 2;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/** Slow start and slow end. */
export function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Remainder that stays positive for negative numbers. */
export function mod(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** Random number in [-size, size), for shakes and TV noise. */
export function jitter(size: number): number {
  return (Math.random() * 2 - 1) * size;
}

/** #rrggbb with transparency. */
export function withAlpha(hex: string, alpha: number): string {
  const channel = (at: number) => parseInt(hex.slice(at, at + 2), 16);
  return `rgba(${channel(1)},${channel(3)},${channel(5)},${alpha})`;
}
