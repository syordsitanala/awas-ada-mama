import { paintCloth, paintStitches, type Cloth } from '../cloth';
import { paintFur } from '../fur';
import { drawPart, paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';
import { NAVY, paintNeckline } from './clothes';
import { paintToes } from './limbs';

/** Where the neck comes out of the shirt. The ground is at 0. */
export const NECK_Y = -150;
/** The joints of the right front leg, and how far the bone below leans in. */
const SHOULDER = { x: 42, y: -118, lean: 0.21 } as const;
const ELBOW = { x: 30, y: -69, lean: 0.155 } as const;

/**
 * The kid sitting up straight, without a head. The front legs stand between the hind paws, as cats do it. This is one
 * picture, so sleeves, legs and the cone above can throw their shadows on what is below them.
 */
export function paintSitting(density: number, foot: Part): Part {
  return paintPart([-92, -162, 184, 182], density, (ctx) => {
    const both = (joint: { x: number; y: number; lean: number }, draw: (side: number) => void) => {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * joint.x, joint.y);
        ctx.rotate(side * joint.lean);
        draw(side);
        ctx.restore();
      }
    };
    paintCloth(ctx, BODY, 76);
    ctx.translate(0, NECK_Y - 1);
    paintNeckline(ctx);
    ctx.translate(0, 1 - NECK_Y);
    both({ x: 57, y: -1, lean: -0.1 }, () => drawPart(ctx, foot));
    shade(ctx, [-26, -66, -22, -30, -19, 4], 44);
    shade(ctx, [26, -66, 22, -30, 19, 4], 44);
    both(ELBOW, (side) => paintFrontLeg(ctx, 64 + side));
    shade(ctx, [-34, -112, -20, -84, -21, -60], 34);
    shade(ctx, [34, -112, 20, -84, 21, -60], 34);
    both(SHOULDER, (side) => {
      paintCloth(ctx, SLEEVE, 78 + side);
      paintStitches(ctx, traceCuff, 'rgba(0,0,0,.4)');
    });
    // The cone keeps the lamp off the chest.
    shade(ctx, [-84, -124, 0, -62, 84, -124], 34);
  });
}

/** A soft shadow along a curve. It only falls on what is already there. */
function shade(ctx: CanvasRenderingContext2D, points: readonly number[], width: number): void {
  const [x0, y0, cx, cy, x1, y1] = points;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.strokeStyle = 'rgba(6,12,24,.052)';
  ctx.lineCap = 'round';
  for (let i = 1; i <= 12; i++) {
    ctx.lineWidth = (width * i) / 12;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }
  ctx.restore();
}

/** Sloping shoulders, and knees that push the shirt out on both sides. */
const BODY: Cloth = {
  box: [-86, -158, 172, 170],
  color: NAVY,
  weave: 1,
  folds: [-1, 1].flatMap((s): NonNullable<Cloth['folds']> => [
    [[s * 62, -66, s * 34, -64, s * 38, -10], 6],
    [[s * 58, -78, s * 44, -76, s * 30, -62], 4],
    [[s * 82, -22, s * 72, -4, s * 44, -3], 5],
  ]),
  pattern(c) {
    for (const s of [-1, 1]) spot(c, s * 61, -36, 24, 32, LIGHT, 0.26);
    spot(c, 0, -34, 34, 74, DARK, 0.34);
  },
  shape(c) {
    c.moveTo(-31, -152);
    c.quadraticCurveTo(0, -136, 31, -152);
    c.bezierCurveTo(43, -149, 55, -136, 58, -110);
    c.bezierCurveTo(59, -94, 56, -82, 61, -68);
    c.bezierCurveTo(74, -56, 85, -34, 81, -10);
    c.quadraticCurveTo(78, 5, 58, 6);
    c.quadraticCurveTo(0, 10, -58, 6);
    c.quadraticCurveTo(-78, 5, -81, -10);
    c.bezierCurveTo(-85, -34, -74, -56, -61, -68);
    c.bezierCurveTo(-56, -82, -59, -94, -58, -110);
    c.bezierCurveTo(-55, -136, -43, -149, -31, -152);
  },
};

/** From the shoulder to below the elbow. */
const SLEEVE: Cloth = {
  box: [-26, -22, 52, 86],
  color: NAVY,
  weave: 1,
  folds: [
    [[-20, 12, -2, 25, 18, 14], 4],
    [[-19, 30, 0, 42, 18, 32], 4],
    [[-18, 44, 0, 54, 17, 46], 3.4],
  ],
  shape(c) {
    c.moveTo(-15, -14);
    c.bezierCurveTo(-7, -21, 8, -20, 15, -10);
    c.bezierCurveTo(22, 4, 20, 32, 18, 57);
    c.quadraticCurveTo(0, 63, -18, 57);
    c.bezierCurveTo(-20, 32, -22, 2, -15, -14);
  },
};

function traceCuff(c: CanvasRenderingContext2D): void {
  c.moveTo(-17, 53);
  c.quadraticCurveTo(0, 59, 17, 53);
}

/** Straight down, with the paw flat on the ground. The top is inside the sleeve. */
function paintFrontLeg(ctx: CanvasRenderingContext2D, seed: number): void {
  paintFur(
    ctx,
    {
      box: [-19, -8, 38, 90],
      shape(c) {
        c.moveTo(-13, -6);
        c.lineTo(13, -6);
        c.bezierCurveTo(13, 18, 10.5, 40, 11, 53);
        c.bezierCurveTo(17.5, 58, 18, 77, 0, 78);
        c.bezierCurveTo(-18, 77, -17.5, 58, -11, 53);
        c.bezierCurveTo(-10.5, 40, -13, 18, -13, -6);
      },
      tones(m) {
        spot(m, -6, 28, 12, 56, LIGHT, 0.36);
        spot(m, 15, 32, 11, 56, DARK, 0.5);
        for (const y of [14, 27, 40]) stripe(m, [-15, y - 2, -2, y + 4, 15, y - 1], 3.6, '#1c1c1c');
        spot(m, 0, 67, 21, 17, LIGHT, 0.75);
        spot(m, 4, 83, 21, 8, DARK, 0.5);
        spot(m, 0, 3, 26, 17, DARK, 0.85);
      },
      flow: (x) => Math.PI / 2 - x * 0.02,
      length: 4,
    },
    seed,
  );
  paintToes(ctx, 0, 73.5, 5);
}
