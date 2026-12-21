import { describe, expect, it } from 'vitest';
import { RULES } from '../src/game/core/config';
import type { GameEvent } from '../src/game/core/events';
import { createGame, createNextNight, type ChannelSlot, type GameState } from '../src/game/core/state';
import { step } from '../src/game/core/step';
import { createRng } from '../src/game/engine/rng';

const POOL: ChannelSlot[] = [
  { id: 'lesson', role: 'study' },
  { id: 'cartoon', role: 'fun' },
  ...['a', 'b', 'c', 'd'].map((id) => ({ id, role: 'filler' }) as const),
];
const DT = 1 / 60;
const never = () => 0.999;

function newGame(night = 1): GameState {
  return createGame(POOL, createRng(1), night);
}
function channelWith(state: GameState, role: ChannelSlot['role']): number {
  return state.lineup.findIndex((slot) => slot.role === role);
}
/** Keeps Mama away and the hot scene off, so a test sees only the rule it is about. */
function quietGame(): GameState {
  const state = newGame();
  state.mom.duration = 1000;
  state.hotScene.duration = 1000;
  return state;
}
function run(state: GameState, seconds: number, rng = never): GameEvent[] {
  const events: GameEvent[] = [];
  for (let left = seconds; left > 0; left -= DT) events.push(...step(state, [], DT, rng));
  return events;
}
function types(events: GameEvent[]): string[] {
  return events.map((event) => event.type);
}

describe('channels', () => {
  it('offers one study, one fun and three filler channels every night', () => {
    for (let seed = 0; seed < 50; seed++) {
      const roles = createGame(POOL, createRng(seed)).lineup.map((slot) => slot.role);
      expect(roles.sort()).toEqual(['filler', 'filler', 'filler', 'fun', 'study']);
    }
  });

  it('starts on the study channel', () => {
    const state = newGame();
    expect(state.lineup[state.channel].role).toBe('study');
  });

  it('wraps around in both directions', () => {
    const state = quietGame();
    state.channel = 4;
    step(state, [{ type: 'next' }], DT, never);
    expect(state.channel).toBe(0);
    step(state, [{ type: 'previous' }], DT, never);
    expect(state.channel).toBe(4);
  });

  it('says nothing when the chosen channel is already on', () => {
    const state = quietGame();
    expect(step(state, [{ type: 'select', channel: state.channel }], DT, never)).toEqual([]);
  });
});

describe('homework', () => {
  it('only grows on the study channel and ends the night at 100', () => {
    const state = quietGame();
    run(state, 5);
    expect(state.homework).toBeCloseTo(5 * state.config.homeworkRate, 0);
    state.channel = channelWith(state, 'filler');
    const before = state.homework;
    run(state, 5);
    expect(state.homework).toBe(before);
    state.channel = channelWith(state, 'study');
    expect(types(run(state, state.config.length))).toContain('nightCleared');
    expect(state.mode).toBe('clear');
  });

  it('is game over at 21:00 when it is not finished', () => {
    const state = quietGame();
    state.channel = channelWith(state, 'filler');
    expect(run(state, state.config.length + 1).at(-1)).toEqual({ type: 'gameOver', reason: 'late' });
  });
});

describe('combo', () => {
  it('climbs to x2 and x3 and resets when the channel changes', () => {
    const state = quietGame();
    state.channel = channelWith(state, 'fun');
    const events = run(state, state.config.combo3At + 0.1);
    expect(events.filter((event) => event.type === 'comboUp')).toEqual([
      { type: 'comboUp', multiplier: 2, total: 2 },
      { type: 'comboUp', multiplier: 3, total: 3 },
    ]);
    step(state, [{ type: 'next' }], DT, never);
    expect(state.multiplier).toBe(1);
    expect(state.combo).toBe(0);
  });

  it('doubles fun during the hot scene', () => {
    const gain = (hot: boolean) => {
      const state = quietGame();
      state.channel = channelWith(state, 'fun');
      state.hotScene.on = hot;
      run(state, 1);
      return state.fun;
    };
    expect(gain(true)).toBeCloseTo(gain(false) * 2);
  });
});

describe('hot scene', () => {
  it('warns once, starts, and tells whether the player is watching', () => {
    const state = quietGame();
    state.hotScene.duration = 4;
    state.channel = channelWith(state, 'fun');
    const events = types(run(state, 4.1)).filter((type) => type.startsWith('hotScene'));
    expect(events).toEqual(['hotSceneSoon', 'hotSceneStarted']);
    expect(state.hotScene.on).toBe(true);
    expect(state.hotScene.duration).toBeCloseTo(RULES.hotScene.lengthMax, 1);
  });
});

describe('Mama', () => {
  function openDoorOn(role: ChannelSlot['role'], rng = never): { state: GameState; events: GameEvent[] } {
    const state = quietGame();
    state.channel = channelWith(state, role);
    Object.assign(state.mom, { phase: 'approach', time: 1, duration: 1 });
    return { state, events: step(state, [], DT, rng) };
  }

  it('catches the player on the fun channel', () => {
    const { state, events } = openDoorOn('fun');
    expect(types(events)).toEqual(['doorOpened', 'caught']);
    expect(state.hearts).toBe(RULES.hearts - 1);
    expect(state.mom).toMatchObject({ phase: 'leave', angry: true });
  });

  it('ignores channel input for a moment after catching the player', () => {
    const { state } = openDoorOn('fun');
    const channel = state.channel;
    step(state, [{ type: 'next' }], DT, never);
    expect(state.channel).toBe(channel);
    run(state, RULES.caught.inputLock);
    step(state, [{ type: 'next' }], DT, never);
    expect(state.channel).not.toBe(channel);
  });

  it('ends the game when the last heart is gone', () => {
    const state = quietGame();
    state.channel = channelWith(state, 'fun');
    state.hearts = 1;
    Object.assign(state.mom, { phase: 'peek', time: 0, duration: 1 });
    expect(step(state, [], DT, never).at(-1)).toEqual({ type: 'gameOver', reason: 'caught' });
  });

  it('leaves other channels alone and sometimes praises homework', () => {
    expect(types(openDoorOn('filler').events)).toEqual(['doorOpened']);
    expect(types(openDoorOn('study').events)).toEqual(['doorOpened']);
    expect(types(openDoorOn('study', () => 0).events)).toEqual(['doorOpened', 'praised']);
  });

  it('counts a near miss when the fun channel was left just in time', () => {
    const state = quietGame();
    state.channel = channelWith(state, 'fun');
    Object.assign(state.mom, { phase: 'approach', time: 0.95, duration: 1 });
    const events = step(state, [{ type: 'select', channel: channelWith(state, 'study') }], 0.06, never);
    expect(types(events)).toEqual(['channelChanged', 'doorOpened', 'nearMiss']);
    expect(state.nightScore).toBe(RULES.points.nearMiss);
  });

  it('makes no footstep events on a silent visit', () => {
    const steps = (silent: boolean) => {
      const state = quietGame();
      Object.assign(state.mom, { phase: 'approach', time: 0, duration: 1.4, silent });
      return types(run(state, 1.3)).filter((type) => type === 'footstep').length;
    };
    expect(steps(true)).toBe(0);
    expect(steps(false)).toBeGreaterThan(3);
  });

  it('turns around before the door when the visit is fake', () => {
    const state = quietGame();
    Object.assign(state.mom, { phase: 'approach', time: 0, duration: 1, fake: true });
    expect(types(run(state, 1.1))).not.toContain('doorOpened');
    expect(state.mom.phase).toBe('recede');
  });

  it('comes sooner when the player keeps watching', () => {
    const wait = (suspicion: number) => {
      const state = quietGame();
      state.mom.duration = 10;
      let seconds = 0;
      while (state.mom.phase === 'idle') {
        state.suspicion = suspicion;
        step(state, [], DT, never);
        state.homework = 0;
        seconds += DT;
      }
      return seconds;
    };
    expect(wait(1)).toBeLessThan(wait(0) * 0.65);
  });
});

describe('score', () => {
  it.each([
    [20, 0],
    [32, 1],
    [65, 2],
    [98, 3],
  ])('gives the right stars for %i percent fun', (fun, stars) => {
    const state = quietGame();
    Object.assign(state, { fun, homework: 100 });
    step(state, [], DT, never);
    const { perFun, perStar, perHeart } = RULES.points;
    expect(state.stars).toBe(stars);
    expect(state.score).toBe(fun * perFun + stars * perStar + RULES.hearts * perHeart);
  });

  it('keeps hearts and score for the next night', () => {
    const state = quietGame();
    Object.assign(state, { hearts: 2, homework: 100 });
    step(state, [], DT, never);
    const next = createNextNight(state, createRng(2));
    expect(next).toMatchObject({ night: 2, hearts: 2, score: state.score, nightScore: 0, homework: 0, mode: 'play' });
  });

  it('does nothing once the night is over', () => {
    const state = quietGame();
    state.mode = 'over';
    expect(step(state, [{ type: 'next' }], DT, never)).toEqual([]);
    expect(state.time).toBe(0);
  });
});
