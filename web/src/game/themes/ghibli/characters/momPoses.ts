import { CALM, type Expression } from './face';

export type MomMood = 'suspicious' | 'happy' | 'watching' | 'scared' | 'furious';

export type MomPose = Expression & {
  lean: number;
  tilt: number;
  shrug: number;
  bristle: number;
  shiver: number;
  /** How much larger she looks when she is furious. */
  loom: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  swing: number;
};

const REST: MomPose = {
  ...CALM,
  turn: 0.7,
  lookX: 1,
  lean: 0,
  tilt: 0,
  shrug: 0,
  bristle: 0,
  shiver: 0,
  loom: 0,
  leftX: -30,
  leftY: -122,
  rightX: 26,
  rightY: -122,
  swing: 0,
};

const pose = (changes: Partial<MomPose>): MomPose => ({ ...REST, ...changes });

export const MOM_POSES: Record<MomMood, MomPose> = {
  suspicious: pose({
    ...{ lean: 7, tilt: 0.1, lid: 0.56, pupil: 0.86, brow: -0.15, frown: 0.75, smile: -0.7, wide: 0.8, blush: 0.1 },
    ...{ leftX: -29, leftY: -118, rightX: 13, rightY: -182 },
  }),
  happy: pose({
    ...{ lean: 3, tilt: -0.07, lid: 0, brow: 0.6, smile: 1, open: 0.42, wide: 1.1, blush: 0.9 },
    ...{ leftX: -5, leftY: -152, rightX: 12, rightY: -153 },
  }),
  watching: pose({
    ...{
      lean: 14,
      tilt: 0.05,
      turn: 0.85,
      lid: 1.18,
      pupil: 1.2,
      brow: 0.9,
      open: 0.36,
      wide: 0.7,
      smile: 0.2,
      blush: 0.8,
    },
    ...{ leftX: -4, leftY: -140, rightX: 31, rightY: -200 },
  }),
  scared: pose({
    ...{
      lean: -7,
      tilt: -0.08,
      turn: 0.5,
      lid: 1.3,
      pupil: 0.44,
      brow: 1,
      frown: -1,
      open: 0.5,
      wide: 0.9,
      smile: -0.8,
    },
    ...{ shrug: 1, bristle: 0.3, shiver: 1.1, blush: 0, leftX: -14, leftY: -188, rightX: 17, rightY: -188 },
  }),
  furious: pose({
    ...{
      lean: 16,
      tilt: 0.05,
      turn: 0.75,
      lid: 1.12,
      pupil: 0.46,
      brow: -0.6,
      frown: 1,
      open: 1,
      wide: 1.7,
      smile: -0.4,
    },
    ...{ shrug: 0.7, bristle: 1, shiver: 1, loom: 1, blush: 1 },
    ...{ leftX: -34, leftY: -116, rightX: 58, rightY: -246 },
  }),
};

/** Mama has her own taste in television. */
export function momMoodFor(channelId: string): MomMood {
  if (channelId === 'rumus') return 'happy';
  if (channelId === 'menantu' || channelId === 'gosip') return 'watching';
  return channelId === 'pocong' ? 'scared' : 'suspicious';
}
