import type { GameEvent } from '../core/events';

export type Buzz = 'light' | 'medium' | 'heavy';

/** Footsteps can be felt as well as heard. A silent visit has no footstep events, so nothing gives it away. */
const BUZZES: Partial<Record<GameEvent['type'], Buzz>> = {
  channelChanged: 'light',
  footstep: 'light',
  nearMiss: 'medium',
  hotSceneStarted: 'medium',
  nightCleared: 'medium',
  caught: 'heavy',
  gameOver: 'heavy',
};

export interface Haptics {
  play(event: GameEvent): void;
}

export function createHaptics(vibrate: (buzz: Buzz) => void): Haptics {
  return {
    play(event) {
      const buzz = BUZZES[event.type];
      if (buzz) vibrate(buzz);
    },
  };
}
