import { KID_SAYS } from '../../../content/dialogue';
import type { Look } from './face';

/** Numbers that glide from one pose to the next. Paws are positions; the arms follow. */
export type KidPose = {
  lean: number;
  dip: number;
  tilt: number;
  /** -1 looks at the door, 1 at the TV. */
  turn: number;
  /** How high the tail is, in radians. */
  tail: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
};

/** What changes at once. */
export interface KidMood {
  readonly pose: KidPose;
  readonly look: Look;
  /** What the right paw holds, and the left one. */
  readonly right?: 'remote' | 'pencil';
  readonly left?: 'hanky';
  readonly hop?: number;
  readonly shiver?: number;
  readonly wag?: number;
  readonly pale?: boolean;
  /** Rolled up: a ball, or behind the tail. */
  readonly hides?: 'ball' | 'tail';
  readonly joy?: 'hearts' | 'party';
  readonly sweat?: boolean;
  readonly alarmed?: boolean;
  readonly says?: string;
  /** From the head. Up and to the right unless there is no room. */
  readonly saysAt?: readonly [number, number];
  readonly loud?: boolean;
}

export const KID_REST: KidPose = {
  lean: 0,
  dip: 0,
  tilt: 0,
  turn: 0.8,
  tail: 0.7,
  leftX: -34,
  leftY: -4,
  rightX: 50,
  rightY: -38,
};

const pose = (changes: Partial<KidPose>): KidPose => ({ ...KID_REST, ...changes });

const MOODS: Record<string, KidMood> = {
  kucing: {
    pose: pose({ lean: 6, tilt: 0.05, turn: 0.95, tail: 1.1, leftX: -50, leftY: -88, rightX: 54, rightY: -52 }),
    look: { eyes: 'shine', mouth: 'laugh' },
    right: 'remote',
    hop: 4,
    wag: 0.22,
    joy: 'hearts',
  },
  rumus: {
    pose: pose({
      ...{ lean: -5, dip: 9, tilt: -0.13, turn: 0.15, tail: 0.15 },
      ...{ leftX: -44, leftY: -66, rightX: 18, rightY: -4 },
    }),
    look: { eyes: 'flat', mouth: 'wave' },
    right: 'pencil',
    sweat: true,
    says: KID_SAYS.study,
  },
  menantu: {
    pose: pose({ tilt: 0.07, turn: 0.6, tail: 0.3, leftX: -14, leftY: -70, rightY: -34 }),
    look: { eyes: 'teary', mouth: 'wave', brows: 'worried', crying: true },
    right: 'remote',
    left: 'hanky',
    says: KID_SAYS.drama,
  },
  naga: {
    pose: pose({ lean: -3, tilt: 0.13, turn: 0.7, tail: 0.4 }),
    look: { eyes: 'doubt', mouth: 'flat' },
    right: 'remote',
    says: KID_SAYS.puzzled,
  },
  pocong: {
    pose: pose({ dip: 12, turn: 0.6, leftX: -24, leftY: -60, rightX: 34, rightY: -66 }),
    look: { eyes: 'shock', mouth: 'none', brows: 'worried' },
    hides: 'tail',
    shiver: 1.6,
    pale: true,
    says: KID_SAYS.scared,
  },
  gosip: {
    pose: pose({ lean: 12, tilt: 0.08, turn: 1.1, tail: 0.9, leftX: -30, leftY: -6, rightX: 58, rightY: -104 }),
    look: { eyes: 'dot', mouth: 'o', brows: 'raised' },
    says: KID_SAYS.gossip,
  },
  semut: {
    pose: pose({ dip: 5, tilt: 0.1, tail: 0.1 }),
    look: { eyes: 'spiral', mouth: 'wave' },
    right: 'remote',
    says: KID_SAYS.static,
  },
};

const THRILLED: KidMood = {
  pose: pose({ lean: 8, turn: 0.9, tail: 1.35, leftX: -62, leftY: -118, rightX: 68, rightY: -112 }),
  look: { eyes: 'shine', mouth: 'laugh', brows: 'raised' },
  right: 'remote',
  hop: 11,
  wag: 0.42,
  joy: 'party',
  says: KID_SAYS.hot,
  loud: true,
};

const CAUGHT: KidMood = {
  pose: pose({ turn: -0.4 }),
  look: { eyes: 'shock', mouth: 'wave', brows: 'worried' },
  hides: 'ball',
  shiver: 2.4,
  pale: true,
  says: KID_SAYS.caught,
  loud: true,
};

export interface Moment {
  readonly channelId: string;
  readonly hot: boolean;
  readonly caught: boolean;
  /** Footsteps can be heard. */
  readonly alarmed: boolean;
}

export function kidMoodFor({ channelId, hot, caught, alarmed }: Moment): KidMood {
  if (caught) return CAUGHT;
  const mood = hot ? THRILLED : (MOODS[channelId] ?? MOODS.semut);
  if (!alarmed) return mood;
  // Frozen in the middle of it, eyes on the door.
  return {
    ...mood,
    pose: { ...mood.pose, turn: -0.9, tail: 0.5 },
    look: { eyes: 'shock', mouth: mood.hides ? 'none' : 'wave', brows: 'worried' },
    ...{ hop: 0, wag: 0, shiver: 0.9, joy: undefined, sweat: true, alarmed: true, says: undefined },
  };
}
