import type { GameEvent } from './events';
import type { Rng } from './random';
import { currentRole } from './selectors';
import type { GameState } from './state';
import { applyActions, type PlayerAction } from './systems/channels';
import { updateCombo } from './systems/combo';
import { updateHotScene } from './systems/hotScene';
import { updateMom, updateSuspicion } from './systems/mom';
import { clearNight, endGame } from './systems/score';

/** Moves the game forward by `dt` seconds. Changes `state` in place and returns what happened. */
export function step(state: GameState, input: readonly PlayerAction[], dt: number, rng: Rng): GameEvent[] {
  const events: GameEvent[] = [];
  if (state.mode !== 'play') return events;

  applyActions(state, input, events);
  state.time += dt;
  state.inputLock = Math.max(0, state.inputLock - dt);

  if (currentRole(state) === 'study') {
    state.homework = Math.min(100, state.homework + state.config.homeworkRate * dt);
  }
  updateHotScene(state, dt, rng, events);
  updateCombo(state, dt, events);
  updateSuspicion(state, dt);

  if (state.homework >= 100) clearNight(state, events);
  else if (state.time >= state.config.length) endGame(state, 'late', events);
  else updateMom(state, dt, rng, events);
  return events;
}
