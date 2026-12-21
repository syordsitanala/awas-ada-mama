import { RULES } from '../config';
import type { GameEvent } from '../events';
import { shuffle, type Rng } from '../random';
import { currentRole } from '../selectors';
import type { ChannelSlot, GameState } from '../state';
import { resetCombo } from './combo';

export type PlayerAction =
  { readonly type: 'next' } | { readonly type: 'previous' } | { readonly type: 'select'; readonly channel: number };

/** One 'study', one 'fun' and the fillers. */
export const CHANNELS_PER_NIGHT = 2 + RULES.fillersPerNight;

/** The two channels that matter plus three random fillers, in random order. */
export function pickLineup(pool: readonly ChannelSlot[], rng: Rng): ChannelSlot[] {
  const main = pool.filter((slot) => slot.role !== 'filler');
  const fillers = shuffle(
    rng,
    pool.filter((slot) => slot.role === 'filler'),
  );
  return shuffle(rng, [...main, ...fillers.slice(0, RULES.fillersPerNight)]);
}

export function applyActions(state: GameState, actions: readonly PlayerAction[], events: GameEvent[]): void {
  for (const action of actions) {
    if (action.type === 'select') switchChannel(state, action.channel, events);
    else switchChannel(state, state.channel + (action.type === 'next' ? 1 : -1), events);
  }
}

function switchChannel(state: GameState, target: number, events: GameEvent[]): void {
  if (state.inputLock > 0) return;
  const count = state.lineup.length;
  const channel = ((target % count) + count) % count;
  if (channel === state.channel) return;

  if (currentRole(state) === 'fun') {
    state.leftFunAt = state.time;
    resetCombo(state);
  }
  state.channel = channel;
  events.push({ type: 'channelChanged', channel });
}
