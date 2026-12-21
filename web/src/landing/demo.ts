import { currentRole } from '../game/core/selectors';
import { createGame, type ChannelRole, type GameState } from '../game/core/state';
import { step } from '../game/core/step';
import type { PlayerAction } from '../game/core/systems/channels';
import { createRng } from '../game/engine/rng';
import { createEffects, fadeEffects, showEvent, type Effects } from '../game/render/effects';
import type { Theme, ThemeChannel } from '../game/render/theme';
import { themedLineup } from '../game/render/view';

const RESULT_SECONDS = 3;
const STEP = 1 / 60;

export interface Demo {
  /** Several canvases may share one demo, so it moves to a point in time instead of by a step. */
  advanceTo(time: number): void;
  draw(theme: Theme, time: number): void;
}

/** Plays night 1 by itself with the real rules. Every now and then it switches back too late. */
export function createDemo(channels: readonly ThemeChannel[], seed: number): Demo {
  const rng = createRng(seed);
  let state: GameState;
  let effects: Effects;
  let lineup: ThemeChannel[];
  let clock = -1;
  /** Seconds until the next key press, the next change of plan, and the next night. */
  let press = 0;
  let plan = 0;
  let rest = 0;
  let wants: ChannelRole = 'fun';
  let careless = false;

  const open = () => {
    state = createGame(channels, rng);
    effects = createEffects();
    lineup = themedLineup(state, channels);
    press = 1.2;
    plan = 0;
    rest = RESULT_SECONDS;
  };
  open();

  function decide(dt: number): PlayerAction[] {
    const { mom, hotScene, homework, time, config } = state;
    if (mom.phase === 'idle') careless = rng() < 0.2;
    plan -= dt;
    press -= dt;
    if (plan <= 0) {
      const onSchedule = homework >= (time / config.length) * 112 - 12;
      wants = onSchedule || hotScene.on ? 'fun' : 'study';
      plan = 3.5;
    }
    const danger = (mom.phase === 'approach' && mom.time > 0.45) || mom.phase === 'peek';
    const target = danger && !careless ? 'study' : wants;
    if (press > 0 || currentRole(state) === target) return [];
    press = danger ? 0.12 : 0.3 + rng() * 0.3;
    return [{ type: 'next' }];
  }

  function tick(dt: number): void {
    if (state.mode !== 'play') {
      rest -= dt;
      if (rest <= 0) open();
      return;
    }
    const events = step(state, decide(dt), dt, rng);
    fadeEffects(effects, dt);
    for (const event of events) showEvent(effects, event, lineup);
  }

  return {
    advanceTo(time) {
      if (clock >= 0) {
        const elapsed = Math.min(time - clock, 0.1);
        for (let left = elapsed; left > 0; left -= STEP) tick(Math.min(left, STEP));
      }
      clock = time;
    },
    draw(theme, time) {
      if (state.mode === 'play') theme.drawGame({ state, lineup: themedLineup(state, theme.channels), effects }, time);
      else theme.drawScreen(state.mode, time);
    },
  };
}
