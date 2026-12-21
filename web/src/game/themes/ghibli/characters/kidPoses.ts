import { CALM, type Expression } from './face';

/** Everything that moves on the kid. Hands are positions; the elbows follow. */
export type KidPose = Expression & {
  lean: number;
  dip: number;
  tilt: number;
  shrug: number;
  bristle: number;
  /** 1 pulls the sarong over the head. */
  hood: number;
  shiver: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  /** Hair and cloth that swing on after the body stops. */
  swing: number;
};

export const KID_REST: KidPose = {
  ...CALM,
  lean: 0,
  dip: 0,
  tilt: 0,
  shrug: 0,
  bristle: 0,
  hood: 0,
  shiver: 0,
  leftX: -40,
  leftY: -5,
  rightX: 52,
  rightY: -14,
  swing: 0,
};

const pose = (changes: Partial<KidPose>): KidPose => ({ ...KID_REST, ...changes });

const WATCHING: Record<string, KidPose> = {
  kucing: pose({
    ...{ lean: 9, dip: -4, tilt: 0.05, turn: 0.8, lid: 1.16, pupil: 1.18, lookX: 0.8, brow: 0.8, blush: 0.9 },
    ...{ open: 0.62, wide: 1.2, smile: 1, leftX: -14, leftY: -8, rightX: 52, rightY: -34 },
  }),
  rumus: pose({
    ...{ lean: -7, dip: 7, tilt: -0.15, turn: -0.05, lid: 0.46, lookX: -0.1, lookY: 0.8, brow: -0.1, frown: -0.35 },
    ...{ smile: -0.45, wide: 0.7, blush: 0.2, leftX: -33, leftY: -84, rightX: 20, rightY: -3 },
  }),
  menantu: pose({
    ...{ lean: 5, tilt: 0.09, turn: 0.65, lid: 0.98, pupil: 1.1, brow: 0.7, frown: -1, blush: 0.8, tears: 1 },
    ...{ open: 0.24, wide: 0.95, smile: -0.8, leftX: -6, leftY: -72, rightX: 50, rightY: -12 },
  }),
  naga: pose({
    ...{ lean: -3, tilt: 0.15, turn: 0.6, lid: 0.62, pupil: 0.8, brow: 0.35, frown: 0.25, smile: -0.4, wide: 0.7 },
    ...{ blush: 0.2, leftX: -20, leftY: -5 },
  }),
  pocong: pose({
    ...{ dip: 6, turn: 0.5, lid: 1.26, pupil: 0.52, brow: 0.9, frown: -1, open: 0.3, wide: 0.8, smile: -0.8 },
    ...{ blush: 0, shrug: 1, hood: 1, shiver: 1.1, leftX: -13, leftY: -62, rightX: 19, rightY: -62 },
  }),
  gosip: pose({
    ...{ lean: 13, dip: -2, tilt: -0.12, turn: 0.85, lid: 1.14, lookX: 1, brow: 1, open: 0.42, wide: 0.55, smile: 0 },
    ...{ leftX: -10, leftY: -7, rightX: 49, rightY: -100 },
  }),
  semut: pose({
    ...{ dip: 9, tilt: 0.1, turn: 0.55, lid: 0.7, pupil: 0.62, brow: 0.2, frown: -0.2, open: 0.24, wide: 0.7 },
    ...{ smile: -0.2, blush: 0.1, leftX: -34, leftY: -4 },
  }),
};

const THRILLED = pose({
  ...{ lean: 11, dip: -12, tilt: 0.04, turn: 0.75, lid: 1.32, pupil: 1.25, lookX: 0.8, brow: 1.2, blush: 1 },
  ...{ open: 1, wide: 1.5, smile: 1, bristle: 0.16, leftX: -56, leftY: -108, rightX: 66, rightY: -104 },
});

const CAUGHT = pose({
  ...{ lean: 10, dip: -8, tilt: 0.08, turn: -0.75, lid: 1.4, pupil: 0.36, lookX: -0.7, brow: 1.2, frown: -1, blush: 0 },
  ...{ open: 0.86, wide: 1.15, smile: -0.8, shrug: 1, bristle: 1, shiver: 1.6 },
  ...{ leftX: -48, leftY: -92, rightX: 58, rightY: -90 },
});

export interface KidMood {
  readonly channelId: string;
  readonly hot: boolean;
  readonly caught: boolean;
  /** Footsteps can be heard. */
  readonly alarmed: boolean;
}

export function kidPoseFor({ channelId, hot, caught, alarmed }: KidMood): KidPose {
  if (caught) return CAUGHT;
  const base = hot ? THRILLED : (WATCHING[channelId] ?? KID_REST);
  if (!alarmed) return base;
  // Frozen, ears open, eyes on the door.
  return {
    ...base,
    ...{ turn: -0.35, lookX: -1, lookY: 0, lid: 1.2, pupil: 0.74, brow: 1, frown: -0.6, tears: 0 },
    ...{ open: 0.14, wide: 0.75, smile: -0.5, shrug: Math.max(0.6, base.shrug) },
  };
}
