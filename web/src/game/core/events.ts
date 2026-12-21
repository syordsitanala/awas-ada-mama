import type { ChannelRole, Multiplier } from './state';

/** What happened during one step. Sound, toasts, haptics and UI react to these. */
export type GameEvent =
  | { readonly type: 'channelChanged'; readonly channel: number }
  | { readonly type: 'footstep' }
  | { readonly type: 'doorOpened'; readonly channel: number; readonly role: ChannelRole }
  | { readonly type: 'caught'; readonly heartsLeft: number }
  | { readonly type: 'nearMiss' }
  | { readonly type: 'praised' }
  /** `total` includes the hot scene factor, so it is the number shown to the player. */
  | { readonly type: 'comboUp'; readonly multiplier: Multiplier; readonly total: number }
  | { readonly type: 'hotSceneSoon' }
  | { readonly type: 'hotSceneStarted'; readonly watching: boolean }
  | { readonly type: 'nightCleared' }
  | { readonly type: 'gameOver'; readonly reason: GameOverReason };

export type GameOverReason = 'caught' | 'late';
