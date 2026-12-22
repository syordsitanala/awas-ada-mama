import { drawPart, type Part } from '../parts';
import { paintBareArm } from './arms';
import { paintClothes } from './clothes';
import type { CostumeParts } from './costumes';
import { drawEyes, paintIris, type Gaze } from './eyes';
import { paintFace } from './face';
import { paintLimbs } from './limbs';
import { paintLoaf } from './loaf';
import { paintSitting } from './sitting';
import { paintThings } from './things';
import { paintWigs } from './wigs';

/** One cat and a wardrobe. Everybody in this theme is played by him. */
export type Cast = ReturnType<typeof paintCast>;

/** The same cat with everything that is only worn on TV. */
export type Troupe = Cast & CostumeParts;

/** `density` is real pixels per unit. A head is about 130 units wide. */
export function paintCast(density: number) {
  const limbs = paintLimbs(density);
  const bareArm = paintBareArm(density);
  return {
    ...paintFace(density),
    iris: paintIris(density),
    ...limbs,
    bareArm,
    sitting: paintSitting(density, limbs.foot),
    loaf: paintLoaf(density),
    ...paintClothes(density, bareArm),
    ...paintWigs(density),
    ...paintThings(density),
  };
}

/** What a head does, as numbers that glide. The mouth never joins in. */
export type HeadPose = Gaze & {
  /** -1 looks to the left, 1 to the right. */
  turn: number;
  /** 0 stands up, 1 lies flat. Left and right as seen by the viewer. */
  earL: number;
  earR: number;
  /** The wig has a life of its own. */
  wigX: number;
  wigY: number;
  wigTilt: number;
};

export const HEAD_REST: HeadPose = {
  ...{ open: 0.8, pupil: 0.3, lookX: 0, lookY: 0, brow: 0.3 },
  ...{ turn: 0, earL: 0.1, earR: 0.1, wigX: 0, wigY: 0, wigTilt: 0 },
};

export interface HeadOptions {
  readonly wig?: Part;
  /** Every hair on end. */
  readonly bristling?: boolean;
  readonly hissing?: boolean;
  /** Tucked away under a hood. */
  readonly earless?: boolean;
  /** Between the face and the wig, for example tears or glasses. */
  readonly over?: () => void;
}

/** The origin is the middle of the head. */
export function drawHead(
  ctx: CanvasRenderingContext2D,
  cast: Cast,
  pose: HeadPose,
  { wig, bristling, hissing, earless, over }: HeadOptions = {},
): void {
  const { turn } = pose;
  const place = (part: Part, x: number, y: number, rotation = 0, flip = 1, scaleY = 1) => {
    ctx.save();
    ctx.translate(x, y);
    if (rotation) ctx.rotate(rotation);
    ctx.scale(flip, scaleY);
    drawPart(ctx, part);
    ctx.restore();
  };
  for (const [side, flat] of earless
    ? []
    : [
        [-1, pose.earL],
        [1, pose.earR],
      ]) {
    place(
      cast.ear,
      side * (39 + flat * 9) - turn * 3,
      -38 + flat * 10,
      side * (0.22 + flat * 1.05),
      -side,
      1 - flat * 0.18,
    );
  }
  drawPart(ctx, bristling ? cast.bristling : cast.skull);
  place(hissing ? cast.hiss : cast.muzzle, turn * 7, 0);
  drawEyes(ctx, cast.iris, pose, turn);
  for (const side of [-1, 1]) {
    place(cast.whiskers, side * 13 + turn * 7, 21, side * (hissing ? -0.16 : 0.02), side * (1 + turn * side * 0.1));
  }
  over?.();
  // Curtains on both sides of the face have to turn along with the eyes.
  if (wig) place(wig, pose.wigX + turn * (wig === cast.curlers ? 4 : -2), pose.wigY, pose.wigTilt);
}
