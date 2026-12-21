import { describe, expect, it } from 'vitest';
import { nightConfig } from '../src/game/core/config';
import type { GameEvent } from '../src/game/core/events';
import { createGame, createNextNight, type ChannelSlot, type GameState } from '../src/game/core/state';
import { step } from '../src/game/core/step';
import type { PlayerAction } from '../src/game/core/systems/channels';
import { createRng } from '../src/game/engine/rng';
import recorded from './fixtures/prototype-traces.json';

/**
 * The fixture holds games played on the original single-file prototype with seeded randomness: the input of every
 * step and what the prototype did with it. Core has to repeat all of it, number for number.
 */
const POOL: ChannelSlot[] = [
  { id: 'study', role: 'study' },
  { id: 'toon', role: 'fun' },
  ...['sinetron', 'naga', 'pocong', 'gosip', 'semut'].map((id) => ({ id, role: 'filler' }) as const),
];

/** Name of the sound the prototype played for each event. */
function soundOf(event: GameEvent): string {
  switch (event.type) {
    case 'comboUp':
      return `combo${event.multiplier}`;
    case 'channelChanged':
      return 'click';
    case 'footstep':
      return 'step';
    case 'doorOpened':
      return 'door';
    case 'caught':
      return 'caught';
    case 'nearMiss':
      return 'near';
    case 'praised':
      return 'good';
    case 'hotSceneSoon':
      return 'hotSoon';
    case 'hotSceneStarted':
      return 'hotIn';
    case 'nightCleared':
      return 'win';
    case 'gameOver':
      return 'lose';
  }
}

function snapshot(s: GameState): (string | number | boolean)[] {
  const { mom, hotScene: hot } = s;
  return [
    ...[s.night, s.mode, s.hearts, s.channel, s.time, s.homework, s.fun, s.score, s.nightScore, s.nearMisses],
    ...[s.suspicion, s.inputLock, s.combo, s.multiplier],
    ...[mom.phase, mom.time, mom.duration, mom.fake, mom.silent, mom.stay],
    ...[hot.on, hot.time, hot.duration],
  ];
}

function toAction([, kind, channel = 0]: number[]): PlayerAction {
  if (kind === 2) return { type: 'select', channel };
  return { type: kind === 0 ? 'next' : 'previous' };
}

describe('rules recorded from the prototype', () => {
  it('uses the same balance for nights 1 to 20', () => {
    recorded.configs.forEach((old, i) => {
      const now = nightConfig(i + 1);
      const values = [now.length, now.warning, now.peek, now.gapMin, now.gapMax, now.fakeChance, now.silentChance];
      expect(values).toEqual([old.night, old.warn, old.peek, old.gapMin, old.gapMax, old.fake, old.silent]);
      expect([now.stayChance, now.homeworkRate, now.funRate]).toEqual([old.stay, old.prRate, old.funRate]);
      expect([now.combo2At, now.combo3At]).toEqual([old.c2, old.c3]);
    });
  });

  it.each(recorded.traces.map((trace) => [trace.name, trace] as const))('%s', (_name, trace) => {
    const rng = createRng(trace.seed);
    const dtRng = createRng(trace.seed + 1000);
    // The prototype always starts on night 1 and draws random numbers for it, even when a later night follows.
    let state = createGame(POOL, rng);
    if (trace.night > 1) state = createGame(POOL, rng, trace.night);

    const lineups = [state.lineup.map((slot) => slot.id)];
    const actions = new Map(trace.actions.map((action) => [action[0], toAction(action)]));
    const checkpoints = new Map(trace.checkpoints.map(([at, ...values]) => [at as number, values]));
    const events: [number, string][] = [];

    for (let i = 0; i <= trace.steps; i++) {
      const action = actions.get(i);
      const happened = step(state, action ? [action] : [], 0.008 + dtRng() * 0.026, rng);
      events.push(...happened.map((event): [number, string] => [i, soundOf(event)]));

      const expected = checkpoints.get(i);
      if (expected) {
        snapshot(state).forEach((value, field) => {
          const want = expected[field];
          if (typeof value === 'number') expect(value, `step ${i}, field ${field}`).toBeCloseTo(want as number, 7);
          else expect(value, `step ${i}, field ${field}`).toBe(want);
        });
      }
      if (state.mode === 'clear' && lineups.length < trace.nights) {
        state = createNextNight(state, rng);
        lineups.push(state.lineup.map((slot) => slot.id));
      }
    }
    expect(events).toEqual(trace.events);
    expect(lineups).toEqual(trace.lineups);
  });
});
