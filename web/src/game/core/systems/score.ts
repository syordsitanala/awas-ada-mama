import { RULES } from '../config';
import type { GameEvent, GameOverReason } from '../events';
import type { GameState, Stars } from '../state';

function starsFor(fun: number): Stars {
  return RULES.starsAt.filter((needed) => fun >= needed).length as Stars;
}

/** Homework is done before 21:00. Fun, stars and hearts turn into points. */
export function clearNight(state: GameState, events: GameEvent[]): void {
  const { perFun, perStar, perHeart } = RULES.points;
  state.mode = 'clear';
  state.stars = starsFor(state.fun);
  state.nightScore += Math.round(state.fun * perFun) + state.stars * perStar + state.hearts * perHeart;
  state.score += state.nightScore;
  events.push({ type: 'nightCleared' });
}

export function endGame(state: GameState, reason: GameOverReason, events: GameEvent[]): void {
  state.mode = 'over';
  state.score += state.nightScore;
  events.push({ type: 'gameOver', reason });
}
