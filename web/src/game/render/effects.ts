import { MOM_CATCHES, MOM_PRAISES, TOASTS } from '../content/dialogue';
import type { GameEvent } from '../core/events';
import type { ThemeChannel } from './theme';

export type ToastKind = 'nearMiss' | 'praise' | 'hotScene' | 'combo2' | 'combo3';

/** Short-lived things on screen that have no influence on the rules. Values of 1 fade to 0. */
export interface Effects {
  /** Red flash and shake after being caught. */
  flash: number;
  shake: number;
  /** TV noise after a channel change. */
  channelFlash: number;
  toast: { readonly kind: ToastKind; readonly text: string; left: number } | null;
  /** What Mama says. */
  bubble: { readonly text: string; left: number } | null;
}

const FADE = { flash: 2.6, shake: 2.2, channelFlash: 3.4 };

export function createEffects(): Effects {
  return { flash: 0, shake: 0, channelFlash: 0, toast: null, bubble: null };
}

export function fadeEffects(effects: Effects, dt: number): void {
  effects.flash = Math.max(0, effects.flash - dt * FADE.flash);
  effects.shake = Math.max(0, effects.shake - dt * FADE.shake);
  effects.channelFlash = Math.max(0, effects.channelFlash - dt * FADE.channelFlash);
  if (effects.toast && (effects.toast.left -= dt) <= 0) effects.toast = null;
  if (effects.bubble && (effects.bubble.left -= dt) <= 0) effects.bubble = null;
}

export function showEvent(effects: Effects, event: GameEvent, lineup: readonly ThemeChannel[]): void {
  switch (event.type) {
    case 'channelChanged':
      effects.channelFlash = 1;
      break;
    case 'doorOpened': {
      const { comments } = lineup[event.channel];
      if (comments) effects.bubble = { text: pick(comments), left: 1.6 };
      break;
    }
    case 'caught':
      effects.flash = 1;
      effects.shake = 1;
      effects.bubble = { text: pick(MOM_CATCHES), left: 1.9 };
      break;
    case 'nearMiss':
      effects.toast = { kind: 'nearMiss', text: TOASTS.nearMiss, left: 0.9 };
      break;
    case 'praised':
      effects.toast = { kind: 'praise', text: pick(MOM_PRAISES), left: 1 };
      break;
    case 'comboUp':
      effects.toast = {
        kind: event.multiplier === 3 ? 'combo3' : 'combo2',
        text: TOASTS.combo(event.total),
        left: 0.8,
      };
      break;
    case 'hotSceneStarted':
      if (event.watching) effects.toast = { kind: 'hotScene', text: TOASTS.hotScene, left: 0.9 };
      break;
  }
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
