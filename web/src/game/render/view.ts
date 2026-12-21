import { hotFactor } from '../core/selectors';
import type { GameState } from '../core/state';
import { clamp, smooth } from './math';
import type { GameView, ThemeChannel } from './theme';

/** Tonight's channels with the names and colours of one theme. */
export function themedLineup(state: GameState, channels: readonly ThemeChannel[]): ThemeChannel[] {
  return state.lineup.flatMap((slot) => channels.filter((channel) => channel.id === slot.id));
}

export function currentChannel({ state, lineup }: GameView): ThemeChannel {
  return lineup[state.channel];
}

/** Adegan Seru is on and the player is watching it. */
export function isHotNow(view: GameView): boolean {
  return view.state.hotScene.on && currentChannel(view).role === 'fun';
}

export interface DoorPose {
  /** 0 is closed, 1 is wide open. */
  readonly open: number;
  /** How close the foot shadows under the door are, from 0 to 1. */
  readonly shadow: number;
  /** Mama caught the player and is still in the doorway. */
  readonly furious: boolean;
  /** Footsteps can be heard. Never true on a silent visit. */
  readonly audible: boolean;
}

export function doorPose({ state: { mom } }: GameView): DoorPose {
  const progress = clamp(mom.time / mom.duration, 0, 1);
  const pose = { open: 0, shadow: 0, furious: false, audible: false };
  switch (mom.phase) {
    case 'idle':
      return pose;
    case 'approach':
      return { ...pose, shadow: smooth(progress), audible: !mom.silent };
    case 'recede':
      return { ...pose, shadow: smooth(1 - progress) };
    case 'peek':
      return { ...pose, shadow: 1, open: Math.min(1, mom.time / 0.18) };
    case 'leave':
      return { ...pose, shadow: 1, open: clamp((1 - progress) * 2.2, 0, 1), furious: mom.angry };
  }
}

export interface Clock {
  readonly text: string;
  /** 0 at 19:00, 1 at 21:00. */
  readonly progress: number;
  readonly late: boolean;
}

export function clock({ state }: GameView): Clock {
  const progress = clamp(state.time / state.config.length, 0, 1);
  const minutes = Math.floor(120 * progress);
  const text = `${19 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  return { text, progress, late: progress > 0.78 };
}

export interface ComboView {
  /** Multiplier shown to the player, hot scene included. */
  readonly total: number;
  /** Progress to the next multiplier, from 0 to 1. */
  readonly progress: number;
  /** Seconds until Adegan Seru starts, or ends while it is on. */
  readonly hotSeconds: number;
}

export function comboView({ state }: GameView): ComboView {
  const { combo, multiplier, config, hotScene } = state;
  const progress =
    multiplier === 3
      ? 1
      : multiplier === 2
        ? (combo - config.combo2At) / (config.combo3At - config.combo2At)
        : combo / config.combo2At;
  return {
    total: multiplier * hotFactor(state),
    progress: clamp(progress, 0, 1),
    hotSeconds: Math.max(1, Math.ceil(hotScene.duration - hotScene.time)),
  };
}
