/** Spreads things evenly without rows or clumps. Both numbers go from 0 to 1. */
export function scatter(i: number): readonly [number, number] {
  return [(0.5 + i * 0.7549) % 1, (0.5 + i * 0.5698) % 1];
}
