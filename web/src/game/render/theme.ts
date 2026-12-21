import type { ChannelSlot, GameState } from '../core/state';
import type { Surface } from '../engine/canvas';
import type { Effects } from './effects';

export type DeepReadonly<T> = T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;

export interface ThemeChannel extends ChannelSlot {
  readonly name: string;
  /** What Mama says when she walks in and this is on. */
  readonly comments?: readonly string[];
  /** Light this show throws into the room, as #rrggbb. */
  readonly tint: string;
}

/** Everything a theme may look at. It never changes any of it. */
export interface GameView {
  readonly state: DeepReadonly<GameState>;
  /** Tonight's channels, in the same order as `state.lineup`. */
  readonly lineup: readonly ThemeChannel[];
  readonly effects: DeepReadonly<Effects>;
}

export type Screen = 'title' | 'clear' | 'over';

export interface Theme {
  readonly id: string;
  /** Shown to players. */
  readonly displayName: string;
  /** Exactly one 'study' and one 'fun' channel, plus at least three fillers. */
  readonly channels: readonly ThemeChannel[];
  /** CSS font shorthands to load before prepare(). */
  readonly fonts: readonly string[];
  /** Paints the sprites. Runs before the first frame and again when size or pixel density changes. */
  prepare(): void;
  /** `t` is a clock in seconds that never stops, not even when the game is paused. */
  drawGame(view: GameView, t: number): void;
  drawScreen(screen: Screen, t: number): void;
  dispose(): void;
}

export interface ThemeStage {
  readonly surface: Surface;
  /** The player asked for less motion: no shaking, no big moving backgrounds. */
  readonly calm: boolean;
}

export type CreateTheme = (stage: ThemeStage) => Theme;
