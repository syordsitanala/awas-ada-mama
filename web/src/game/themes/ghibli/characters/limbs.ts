import { lerp, TAU } from '../../../render/math';
import { LINE, SKIN, SKIN_SHADE } from '../palette';
import type { CelPen } from '../pen';

export type Point = readonly [x: number, y: number];

/** Bends the arm at the elbow, which hangs down or points away from the body. `side` is -1 for the arm on the left. */
function elbow(shoulder: Point, hand: Point, upper: number, lower: number, side: number): Point {
  const dx = hand[0] - shoulder[0];
  const dy = hand[1] - shoulder[1];
  const distance = Math.min(Math.hypot(dx, dy) || 1, (upper + lower) * 0.995);
  const reach = (upper * upper - lower * lower + distance * distance) / (2 * distance);
  const height = Math.sqrt(Math.max(0, upper * upper - reach * reach));
  const angle = Math.atan2(dy, dx);
  const outward = (bend: number): Point => [
    shoulder[0] + Math.cos(angle) * reach - Math.sin(angle) * height * bend,
    shoulder[1] + Math.sin(angle) * reach + Math.cos(angle) * height * bend,
  ];
  const one = outward(1);
  const other = outward(-1);
  const score = ([x, y]: Point) => side * x + y * 1.3;
  return score(one) > score(other) ? one : other;
}

export interface Sleeve {
  readonly color: string;
  readonly shade: string;
  readonly width: number;
  /** Share of the upper arm it covers. */
  readonly length: number;
  readonly stripe?: string;
}

export interface ArmOptions {
  readonly side: 1 | -1;
  readonly width: number;
  readonly upper: number;
  readonly lower: number;
  readonly sleeve: Sleeve;
  readonly skin?: string;
  readonly shade?: string;
  /** Fingers spread instead of a fist. */
  readonly spread?: boolean;
}

export function drawArm(p: CelPen, shoulder: Point, hand: Point, options: ArmOptions): void {
  const { ctx } = p;
  const { side, width, upper, lower, sleeve, skin = SKIN, shade = SKIN_SHADE, spread = false } = options;
  const joint = elbow(shoulder, hand, upper, lower, side);
  const trace = (dy: number) => {
    ctx.beginPath();
    ctx.moveTo(shoulder[0], shoulder[1] + dy);
    ctx.arcTo(joint[0], joint[1] + dy, hand[0], hand[1] + dy, width * 0.8);
    ctx.lineTo(hand[0], hand[1] + dy);
  };
  trace(0);
  p.paint(null, LINE, width + 3.4);
  trace(0);
  p.paint(null, shade, width);
  trace(-width * 0.19);
  p.paint(null, skin, width * 0.62);
  drawHand(p, hand, Math.atan2(hand[1] - joint[1], hand[0] - joint[0]), width * 0.62, spread, skin, shade);
  drawSleeve(p, shoulder, joint, sleeve);
}

/** Loose cloth: round over the shoulder, open at the hem, no line where it joins the shirt. */
function drawSleeve(
  p: CelPen,
  [sx, sy]: Point,
  [jx, jy]: Point,
  { color, shade, width, length, stripe }: Sleeve,
): void {
  const { ctx } = p;
  const reach = Math.hypot(jx - sx, jy - sy) || 1;
  const along = [(jx - sx) / reach, (jy - sy) / reach] as const;
  // Points to the lower side of the arm, where the shadow is.
  const flip = along[0] >= 0 ? 1 : -1;
  const down = [-along[1] * flip, along[0] * flip] as const;
  const at = (far: number, across: number): Point => [
    sx + along[0] * reach * far + down[0] * width * across,
    sy + along[1] * reach * far + down[1] * width * across,
  ];
  const sides = (c: CanvasRenderingContext2D) => {
    c.moveTo(...at(0, -0.5));
    c.quadraticCurveTo(...at(length * 0.5, -0.6), ...at(length, -0.56));
    c.quadraticCurveTo(...at(length * 1.08, 0), ...at(length, 0.6));
    c.quadraticCurveTo(...at(length * 0.5, 0.56), ...at(0.06, 0.44));
  };
  const cloth = (c: CanvasRenderingContext2D) => {
    sides(c);
    c.quadraticCurveTo(...at(-0.24, 0.3), ...at(-0.16, -0.1));
    c.quadraticCurveTo(...at(-0.12, -0.46), ...at(0, -0.5));
    c.closePath();
  };
  ctx.save();
  ctx.beginPath();
  cloth(ctx);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.clip();
  const lines = (tone: string) => {
    if (!stripe) return;
    for (const far of [0.26, 0.72]) p.line([...at(length * far, -0.8), ...at(length * far, 0.8)], tone, width * 0.24);
  };
  if (stripe) lines(stripe);
  ctx.beginPath();
  ctx.moveTo(...at(0.1, 0.2));
  ctx.quadraticCurveTo(...at(length * 0.6, 0.1), ...at(length * 1.2, 0.16));
  ctx.lineTo(...at(length * 1.2, 0.9));
  ctx.lineTo(...at(0.1, 0.9));
  ctx.closePath();
  ctx.fillStyle = shade;
  ctx.globalAlpha = stripe ? 0.72 : 1;
  ctx.fill();
  ctx.restore();
  p.path(sides, null, LINE, 1.8);
}

function drawHand(
  p: CelPen,
  [x, y]: Point,
  angle: number,
  size: number,
  spread: boolean,
  skin: string,
  shade: string,
): void {
  const fingers = [-0.62, -0.2, 0.22, 0.62].map((turn, i) => {
    const reach = size * [1.9, 2.2, 2.15, 1.8][i];
    return [Math.cos(turn) * reach, Math.sin(turn) * reach] as const;
  });
  const thumb = [size * 0.62, size * 1.42] as const;
  p.at(
    x,
    y,
    () => {
      if (spread) {
        for (const tip of [...fingers, thumb]) p.line([size * 0.3, 0, ...tip], LINE, size * 0.6 + 3);
      }
      p.cel(
        (c) => c.ellipse(size * 0.34, 0, size * lerp(1.06, 1, Number(spread)), size * 0.94, 0, 0, TAU),
        skin,
        shade,
        (c) => c.ellipse(size * 0.1, size * 0.74, size * 1.1, size * 0.56, 0, 0, TAU),
        1.6,
      );
      if (spread) {
        for (const tip of [...fingers, thumb]) p.line([size * 0.3, 0, ...tip], skin, size * 0.6);
      } else {
        p.curve([size * 0.6, -size * 0.5, size * 1.14, -size * 0.1, size * 0.64, size * 0.4], LINE, 1);
      }
    },
    angle,
  );
}
