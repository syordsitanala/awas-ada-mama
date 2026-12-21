import { RULES } from './config';
import type { ChannelRole, GameState } from './state';

export function currentRole(state: GameState): ChannelRole {
  return state.lineup[state.channel].role;
}

/** Fun and points count double during Adegan Seru. */
export function hotFactor(state: Pick<GameState, 'hotScene'>): number {
  return state.hotScene.on ? RULES.hotScene.factor : 1;
}
