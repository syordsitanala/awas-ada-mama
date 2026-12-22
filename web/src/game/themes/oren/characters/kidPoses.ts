import { KID_SAYS } from '../../../content/dialogue';
import { HEAD_REST, type HeadPose } from './cat';

/** Numbers that glide from one pose to the next, wig and tail included. */
export type KidPose = HeadPose & {
  lean: number;
  dip: number;
  tilt: number;
  /** Where the tail points at the root, how much it turns, and how puffed up it is. */
  tail: number;
  curl: number;
  puff: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
};

/** What changes at once. The face is never on this list. */
export interface KidMood {
  readonly pose: KidPose;
  readonly paws?: 'knead' | 'write' | 'swat';
  readonly follows?: 'ants' | 'laser';
  readonly bristling?: boolean;
  readonly dozing?: boolean;
  readonly crying?: boolean;
  readonly purring?: boolean;
  /** Inside a cardboard box. */
  readonly boxed?: boolean;
  readonly shiver?: number;
  readonly wag?: number;
  readonly alarmed?: boolean;
  readonly says?: string;
  readonly loud?: boolean;
}

export const KID_REST: KidPose = {
  ...HEAD_REST,
  ...{ lean: 0, dip: 0, tilt: 0, tail: -2.6, curl: 1.4, puff: 1 },
  ...{ leftX: -34, leftY: -6, rightX: 40, rightY: -8 },
};

const pose = (changes: Partial<KidPose>): KidPose => ({ ...KID_REST, ...changes });

const MOODS: Record<string, KidMood> = {
  kucing: {
    pose: pose({
      ...{ turn: 0.85, lookX: 0.75, pupil: 0.92, open: 1.12, brow: 0, earL: -0.05, earR: -0.05 },
      ...{ lean: 7, tail: -2.1, curl: 1.9, leftX: -26, rightX: 30 },
    }),
    paws: 'knead',
    purring: true,
    wag: 0.16,
  },
  rumus: {
    pose: pose({
      ...{ open: 0.44, pupil: 0.24, lookY: 0.5, brow: 0, earL: 0.8, earR: 0.8, wigY: 7, wigTilt: -0.07 },
      ...{ lean: -6, dip: 8, tilt: -0.1, tail: -3, curl: 0.4, leftX: -66, leftY: -104, rightX: 30, rightY: -12 },
    }),
    paws: 'write',
    dozing: true,
    says: KID_SAYS.study,
  },
  menantu: {
    pose: pose({ turn: 0.6, lookX: 0.5, pupil: 0.62, open: 0.96, brow: -0.8, earL: 0.6, earR: 0.6, dip: 3, tail: -3 }),
    crying: true,
    says: KID_SAYS.drama,
  },
  naga: {
    pose: pose({
      ...{ turn: 0.6, lookX: 0.6, pupil: 0.4, open: 0.8, brow: 0.1, earL: 0.5, earR: -0.1 },
      ...{ lean: 5, tilt: 0.42, wigX: 5, wigTilt: 0.06 },
    }),
    wag: 0.05,
    says: KID_SAYS.puzzled,
  },
  pocong: {
    pose: pose({
      ...{ turn: 0.5, lookX: 0.6, pupil: 0.8, open: 1.25, brow: -0.5, earL: 0.9, earR: 0.9, wigY: 4 },
      ...{ dip: 40, puff: 1.6 },
    }),
    boxed: true,
    shiver: 1.2,
    says: KID_SAYS.scared,
  },
  gosip: {
    pose: pose({
      ...{ turn: 1, lookX: 0.95, pupil: 0.7, open: 1.05, brow: 0, earL: 0.1, earR: -0.25 },
      ...{ lean: 15, tilt: 0.12, tail: -2.2, curl: 1.1, leftX: -20, rightX: 86, rightY: -134 },
    }),
    wag: 0.06,
    says: KID_SAYS.gossip,
  },
  semut: {
    pose: pose({ turn: 0.5, pupil: 0.75, open: 1.1, brow: 0, earL: 0, earR: 0, dip: 4 }),
    follows: 'ants',
    wag: 0.1,
    says: KID_SAYS.static,
  },
};

const THRILLED: KidMood = {
  pose: pose({
    ...{ turn: 0.7, lookX: 0.6, pupil: 1, open: 1.35, brow: -0.1, earL: -0.12, earR: -0.12 },
    ...{ wigX: -13, wigY: -9, wigTilt: -0.2, lean: 9, tail: -1.8, curl: 0.9, puff: 1.35 },
    ...{ leftX: -28, leftY: -42, rightX: 66, rightY: -96 },
  }),
  paws: 'swat',
  follows: 'laser',
  wag: 0.36,
  says: KID_SAYS.hot,
  loud: true,
};

const CAUGHT: KidMood = {
  pose: pose({
    ...{ turn: -0.55, lookX: -0.7, pupil: 0, open: 1.38, brow: -0.5, earL: 0.95, earR: 0.95 },
    ...{ wigY: -34, wigTilt: 0.13, wigX: 5, dip: -8, tail: -1.9, curl: 0.4, puff: 2.2 },
    ...{ leftX: -74, leftY: -92, rightX: 70, rightY: -92 },
  }),
  bristling: true,
  shiver: 2,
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
  // Frozen in the middle of it. Only the ears and the eyes went to the door.
  return {
    boxed: mood.boxed,
    pose: {
      ...mood.pose,
      ...{ turn: -0.85, lookX: -1, lookY: 0, pupil: 0.04, open: 1.3, brow: -0.2, earL: -0.2, earR: 0.55 },
    },
    alarmed: true,
  };
}
