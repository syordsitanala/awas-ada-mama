/** Returns a number in [0, 1). Core never creates one itself: the caller passes it in. */
export type Rng = () => number;

export function range(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(range(rng, 0, i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
