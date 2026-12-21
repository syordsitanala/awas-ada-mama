import { nightConfig, RULES, type NightConfig } from './config';
import { range, type Rng } from './random';
import { pickLineup } from './systems/channels';

/** Core knows what a channel does, never what show is on. */
export type ChannelRole = 'study' | 'fun' | 'filler';

export interface ChannelSlot {
  readonly id: string;
  readonly role: ChannelRole;
}

export type Multiplier = 1 | 2 | 3;
export type Stars = 0 | 1 | 2 | 3;

/** approach -> peek -> leave, or approach -> recede when the footsteps were fake. */
export type MomPhase = 'idle' | 'approach' | 'peek' | 'leave' | 'recede';

export interface MomState {
  phase: MomPhase;
  /** Seconds spent in this phase, and how long it lasts. */
  time: number;
  duration: number;
  fake: boolean;
  silent: boolean;
  stay: boolean;
  /** True while she walks away after catching the player. */
  angry: boolean;
  /** Seconds since the last footstep. */
  sinceStep: number;
}

/** Adegan Seru: `time` counts up to `duration`, then `on` flips. */
export interface HotSceneState {
  on: boolean;
  time: number;
  duration: number;
  warned: boolean;
}

export interface GameState {
  mode: 'play' | 'clear' | 'over';
  night: number;
  hearts: number;
  /** Points from finished nights. Tonight's points sit in `nightScore` until the night ends. */
  score: number;
  nightScore: number;
  stars: Stars;
  config: NightConfig;
  /** Every channel the theme offers. Each night uses five of them. */
  pool: readonly ChannelSlot[];
  lineup: readonly ChannelSlot[];
  channel: number;
  time: number;
  /** Both meters go from 0 to 100. */
  homework: number;
  fun: number;
  nearMisses: number;
  suspicion: number;
  /** Seconds until channel input works again after being caught. */
  inputLock: number;
  leftFunAt: number;
  /** Seconds in a row on the fun channel. */
  combo: number;
  multiplier: Multiplier;
  /** Fraction of a point carried to the next step. */
  pointCarry: number;
  mom: MomState;
  hotScene: HotSceneState;
}

export function createGame(pool: readonly ChannelSlot[], rng: Rng, night = 1): GameState {
  return createNight({ pool, night, hearts: RULES.hearts, score: 0 }, rng);
}

/** Keeps hearts and score, resets everything else. */
export function createNextNight(previous: GameState, rng: Rng): GameState {
  const { pool, hearts, score } = previous;
  return createNight({ pool, hearts, score, night: previous.night + 1 }, rng);
}

function createNight(carried: Pick<GameState, 'pool' | 'night' | 'hearts' | 'score'>, rng: Rng): GameState {
  const config = nightConfig(carried.night);
  const lineup = pickLineup(carried.pool, rng);
  const { firstDelay } = RULES.visit;
  const mom: MomState = {
    phase: 'idle',
    time: 0,
    duration: range(rng, config.gapMin + firstDelay, config.gapMax + firstDelay),
    fake: false,
    silent: false,
    stay: false,
    angry: false,
    sinceStep: 0,
  };
  const { firstMin, firstMax } = RULES.hotScene;
  return {
    ...carried,
    mode: 'play',
    config,
    lineup,
    channel: lineup.findIndex((slot) => slot.role === 'study'),
    nightScore: 0,
    stars: 0,
    time: 0,
    homework: 0,
    fun: 0,
    nearMisses: 0,
    suspicion: 0,
    inputLock: 0,
    leftFunAt: -Infinity,
    combo: 0,
    multiplier: 1,
    pointCarry: 0,
    mom,
    hotScene: { on: false, time: 0, duration: range(rng, firstMin, firstMax), warned: false },
  };
}
