import { RULES } from '../config';
import type { GameEvent } from '../events';
import { currentRole, hotFactor } from '../selectors';
import type { GameState, Multiplier } from '../state';

export function resetCombo(state: GameState): void {
  state.combo = 0;
  state.multiplier = 1;
}

/** The longer the fun channel stays on, the faster fun and points go up. */
export function updateCombo(state: GameState, dt: number, events: GameEvent[]): void {
  if (currentRole(state) !== 'fun' || state.mom.phase === 'peek') return;

  state.combo += dt;
  const multiplier = multiplierFor(state);
  const total = multiplier * hotFactor(state);
  if (multiplier > state.multiplier) events.push({ type: 'comboUp', multiplier, total });
  state.multiplier = multiplier;
  state.fun = Math.min(100, state.fun + state.config.funRate * total * dt);

  state.pointCarry += dt * RULES.points.perSecond * total;
  const points = Math.floor(state.pointCarry);
  state.pointCarry -= points;
  state.nightScore += points;
}

function multiplierFor({ combo, config }: GameState): Multiplier {
  if (combo >= config.combo3At) return 3;
  return combo >= config.combo2At ? 2 : 1;
}
