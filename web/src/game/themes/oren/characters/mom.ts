import { mod } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { RED } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawArm, type Half, type Point } from './arms';
import { drawHead, HEAD_REST, type Cast, type HeadPose } from './cat';
import { drawTail } from './limbs';

export type MomMood = 'suspicious' | 'happy' | 'watching' | 'scared' | 'furious' | 'waiting';

interface MomPose {
  readonly head: HeadPose;
  readonly lean?: number;
  readonly tilt?: number;
  readonly shiver?: number;
  /** Every hair on end. */
  readonly bristling?: boolean;
  /** Which way the sandal points, if she took it off. */
  readonly sandal?: number;
  /** Paws, from her feet. */
  readonly left: Point;
  readonly right: Point;
}

const head = (changes: Partial<HeadPose>): HeadPose => ({ ...HEAD_REST, ...changes });

const POSES: Record<MomMood, MomPose> = {
  suspicious: {
    head: head({ open: 0.52, pupil: 0.2, brow: 0.7, turn: 0.75, lookX: 0.9, earL: 0.25, earR: 0.05 }),
    ...{ lean: 7, tilt: 0.09, left: [-58, -90], right: [58, -90] },
  },
  happy: {
    head: head({ open: 0.05, turn: 0.35, earL: -0.05, earR: -0.05 }),
    ...{ tilt: -0.05, left: [-14, -92], right: [14, -92] },
  },
  watching: {
    head: head({ open: 1.12, pupil: 0.9, brow: 0, turn: 0.95, lookX: 0.9, earL: -0.1, earR: -0.2 }),
    ...{ lean: 11, tilt: 0.06, left: [-30, -84], right: [60, -174] },
  },
  scared: {
    head: head({ open: 1.35, pupil: 0.06, brow: -0.6, turn: 0.4, lookX: 0.6, earL: 0.95, earR: 0.95, wigY: -9 }),
    ...{ shiver: 1.4, bristling: true, left: [-62, -168], right: [70, -168] },
  },
  furious: {
    head: head({ open: 1.08, pupil: 0, brow: 1, turn: 0.55, lookX: 0.8, earL: 1, earR: 1, wigY: -5 }),
    ...{ lean: 11, tilt: 0.05, shiver: 1.4, bristling: true, sandal: 0.4, left: [-66, -92], right: [88, -196] },
  },
  /** At the end of the street. She has time. */
  waiting: {
    head: head({ open: 0.6, pupil: 0.12, brow: 0.75, earL: 0.2, earR: 0.2 }),
    ...{ sandal: 2.75, left: [-60, -72], right: [62, -72] },
  },
};

/** Mama has her own taste in television. */
export function momMoodFor(channelId: string): MomMood {
  if (channelId === 'rumus') return 'happy';
  if (channelId === 'menantu' || channelId === 'gosip') return 'watching';
  return channelId === 'pocong' ? 'scared' : 'suspicious';
}

/** The origin is between her feet. */
export function drawMom(p: FilmPen, cast: Cast, mood: MomMood, t: number): void {
  const { ctx } = p;
  const { left, right, shiver = 0, bristling, sandal } = POSES[mood];
  const beat = onTwos(t);
  const furious = mood === 'furious';
  const breath = Math.sin(beat * (furious ? 9 : 2)) * 0.008;
  p.at(shiver * (Math.floor(beat * 12) % 2 ? 1 : -1), 0, () => {
    if (furious) drawAnger(p, t);
    drawTail(ctx, cast, {
      ...{ x: -50, y: -22, length: 130, from: -2.7 + Math.sin(beat * 2.4) * 0.08 },
      ...{ curl: bristling ? 1 : 1.7 + Math.sin(beat * 2.4) * 0.2, fat: bristling ? 2.1 : 1.1 },
    });
    for (const side of [-1, 1]) p.at(side * 32, -7, () => drawPart(ctx, cast.foot));
    p.at(0, -158, () => drawPart(ctx, cast.gown), 0, 1, 1 + breath);
    const swing = furious ? Math.sin(beat * 17) * 0.24 : 0;
    const arms = (half: Half) => {
      drawArm(ctx, cast.gownArm, half, -1, [-49, -132], left);
      drawArm(ctx, cast.gownArm, half, 1, [49, -132], [right[0], right[1] + swing * 26]);
    };
    arms('upper');
    drawMomHead(p, cast, mood, t);
    if (sandal !== undefined) {
      p.at(right[0], right[1] - 4 + swing * 26, () => drawPart(ctx, cast.sandal), sandal + swing);
    }
    arms('lower');
  });
}

/** The origin is between her feet here too. */
export function drawMomHead(p: FilmPen, cast: Cast, mood: MomMood, t: number): void {
  const { head: pose, lean = 0, tilt = 0, bristling } = POSES[mood];
  const beat = onTwos(t);
  const look = { ...pose };
  // A slow blink is the nicest thing a cat can say.
  if (mood === 'happy') look.open = mod(beat, 3.4) < 1 ? 0.55 : 0.05;
  else if (!bristling && mod(beat, 3.7) < 0.13) look.open = 0.05;
  const options = { wig: cast.curlers, bristling, hissing: mood === 'furious' };
  p.at(lean, -200 + Math.sin(beat * 2) * 1.2, () => drawHead(p.ctx, cast, look, options), tilt);
}

/** She brings her own red light. */
function drawAnger(p: FilmPen, t: number): void {
  p.ctx.globalCompositeOperation = 'lighter';
  p.glow(10, -170, 230, RED, 0.5 + 0.08 * Math.sin(t * 20));
  p.ctx.globalCompositeOperation = 'source-over';
}
