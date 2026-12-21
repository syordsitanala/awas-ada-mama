import { RULES } from '../config';
import type { GameEvent } from '../events';
import { range, type Rng } from '../random';
import { currentRole } from '../selectors';
import type { GameState } from '../state';

/** Adegan Seru runs on its own timer, whatever channel is on. */
export function updateHotScene(state: GameState, dt: number, rng: Rng, events: GameEvent[]): void {
  const scene = state.hotScene;
  const { soon, lengthMin, lengthMax, gapMin, gapMax } = RULES.hotScene;

  scene.time += dt;
  if (!scene.on && !scene.warned && scene.duration - scene.time <= soon) {
    scene.warned = true;
    events.push({ type: 'hotSceneSoon' });
  }
  if (scene.time < scene.duration) return;

  scene.on = !scene.on;
  scene.time = 0;
  scene.warned = false;
  scene.duration = scene.on ? range(rng, lengthMin, lengthMax) : range(rng, gapMin, gapMax);
  if (scene.on) events.push({ type: 'hotSceneStarted', watching: currentRole(state) === 'fun' });
}
