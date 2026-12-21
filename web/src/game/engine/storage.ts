import brand from '../../../brand.json';

const BEST_SCORE = `${brand.slug}:best`;

/** Storage can be blocked or full. The game then simply forgets the best score. */
export function loadBestScore(): number {
  try {
    return Number(localStorage.getItem(BEST_SCORE)) || 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE, String(score));
  } catch {
    // Nothing to do: see above.
  }
}
