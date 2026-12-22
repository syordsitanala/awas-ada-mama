import { paintCloth, paintStitches, type Cloth } from '../cloth';
import { paintPart, type Box, type Part } from '../parts';
import type { Fold } from '../soft';

export const NAVY = '#46536e';
const DENIM = '#2c587f';
const BATIK = '#b02a63';

export type ClothesParts = {
  /** Shirt from the collar (y 0) down to the hem. */
  readonly shirt: Part;
  readonly shirtSleeve: Part;
  readonly leg: Part;
  readonly gown: Part;
  readonly gownSleeve: Part;
};

export function paintClothes(density: number): ClothesParts {
  return {
    shirt: paintPart(TORSO, density, paintShirt),
    shirtSleeve: paintPart([-22, -16, 44, 56], density, (ctx) => paintSleeve(ctx, NAVY)),
    leg: paintPart([-28, -8, 56, 80], density, paintLeg),
    gown: paintPart([-86, -10, 172, 168], density, paintGown),
    gownSleeve: paintPart([-22, -16, 44, 56], density, (ctx) => paintSleeve(ctx, BATIK, paintFlowers)),
  };
}

const BELLY: readonly Fold[] = [
  [[-60, 24, -40, 48, -4, 50], 5],
  [[60, 26, 44, 50, 8, 55], 5],
  [[-68, 56, -40, 78, 2, 74], 6],
  [[68, 60, 44, 80, 6, 80], 6],
  [[-60, 90, -20, 104, 34, 96], 5],
];

export const TORSO: Box = [-76, -10, 152, 128];

/** From the shoulders over the belly to the hem. */
function traceTorso(c: CanvasRenderingContext2D): void {
  c.moveTo(-32, -2);
  c.quadraticCurveTo(0, 14, 32, -2);
  c.bezierCurveTo(46, 2, 56, 10, 61, 24);
  c.bezierCurveTo(68, 48, 74, 78, 66, 108);
  c.quadraticCurveTo(0, 121, -66, 108);
  c.bezierCurveTo(-74, 78, -68, 48, -61, 24);
  c.bezierCurveTo(-56, 10, -46, 2, -32, -2);
}

/** Any top, stretched over the same belly. */
export function paintTop(ctx: CanvasRenderingContext2D, color: string, pattern?: Cloth['pattern'], weave = 1): void {
  paintCloth(ctx, { box: [-74, -8, 148, 124], color, folds: BELLY, weave, pattern, shape: traceTorso }, 71);
}

function paintShirt(ctx: CanvasRenderingContext2D): void {
  paintTop(ctx, NAVY);
  paintNeckline(ctx);
  paintStitches(ctx, (c) => c.ellipse(0, -110, 230, 222, 0, 1.28, 1.86), 'rgba(20,28,44,.55)');
}

/** The ribbed collar of the shirt. */
export function paintNeckline(ctx: CanvasRenderingContext2D): void {
  ctx.lineCap = 'round';
  for (const [width, color] of [
    [6, '#36425b'],
    [1, 'rgba(255,255,255,.2)'],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.quadraticCurveTo(0, 17, 32, 0);
    ctx.stroke();
  }
}

export function paintSleeve(
  ctx: CanvasRenderingContext2D,
  color: string,
  pattern?: (ctx: CanvasRenderingContext2D) => void,
) {
  paintCloth(
    ctx,
    {
      box: [-20, -14, 40, 52],
      color,
      pattern,
      weave: 1,
      folds: [
        [[-17, 6, -2, 17, 15, 9], 3.6],
        [[-17, 19, 0, 28, 16, 19], 3.6],
      ],
      shape(c) {
        c.moveTo(-13, -8);
        c.bezierCurveTo(-6, -14, 8, -14, 13, -8);
        c.bezierCurveTo(18, 6, 18, 20, 17, 32);
        c.quadraticCurveTo(0, 38, -17, 32);
        c.bezierCurveTo(-19, 20, -19, 6, -13, -8);
      },
    },
    72,
  );
  paintStitches(
    ctx,
    (c) => {
      c.moveTo(-15.6, 28.4);
      c.quadraticCurveTo(0, 34, 15.6, 28.4);
    },
    'rgba(0,0,0,.35)',
  );
}

/** One leg of the jeans, rolled up at the bottom. The hip is on the origin. */
function paintLeg(ctx: CanvasRenderingContext2D): void {
  paintCloth(
    ctx,
    {
      box: [-27, -6, 54, 76],
      color: DENIM,
      weave: 1,
      folds: [
        [[-25, 10, -4, 25, 18, 16], 5],
        [[-26, 30, -2, 45, 22, 34], 5],
        [[-23, 48, 0, 58, 21, 48], 4],
      ],
      pattern(c) {
        const worn = c.createRadialGradient(-2, 24, 2, -2, 24, 24);
        worn.addColorStop(0, 'rgba(150,190,220,.5)');
        worn.addColorStop(1, 'rgba(150,190,220,0)');
        c.fillStyle = worn;
        c.fillRect(-30, -10, 60, 80);
      },
      shape(c) {
        c.moveTo(-25, -4);
        c.lineTo(25, -4);
        c.bezierCurveTo(28, 20, 24, 44, 20, 60);
        c.quadraticCurveTo(0, 66, -20, 60);
        c.bezierCurveTo(-25, 44, -28, 20, -25, -4);
      },
    },
    73,
  );
  ctx.strokeStyle = '#7fa3c2';
  ctx.lineWidth = 8;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(-21, 60);
  ctx.quadraticCurveTo(0, 67, 21, 60);
  ctx.stroke();
  paintStitches(
    ctx,
    (c) => {
      c.moveTo(-21, 57.6);
      c.quadraticCurveTo(0, 64.4, 21, 57.6);
      c.moveTo(20, 0);
      c.bezierCurveTo(23, 20, 20, 42, 17, 54);
    },
    '#e2a552',
  );
}

/** House dress: big flowers, no waist. */
function paintGown(ctx: CanvasRenderingContext2D): void {
  paintCloth(
    ctx,
    {
      box: [-84, -8, 168, 164],
      color: BATIK,
      pattern: paintFlowers,
      weave: 0.8,
      folds: [
        [[-50, 24, -58, 90, -52, 156], 7],
        [[-18, 50, -26, 100, -16, 158], 8],
        [[18, 44, 28, 100, 20, 158], 8],
        [[54, 30, 64, 90, 56, 156], 7],
        [[-62, 24, -34, 44, -4, 44], 5],
        [[62, 26, 36, 46, 8, 46], 5],
      ],
      shape(c) {
        c.moveTo(-32, -2);
        c.quadraticCurveTo(0, 16, 32, -2);
        c.bezierCurveTo(48, 2, 58, 12, 64, 28);
        c.bezierCurveTo(74, 66, 82, 108, 80, 146);
        c.quadraticCurveTo(0, 158, -80, 146);
        c.bezierCurveTo(-82, 108, -74, 66, -64, 28);
        c.bezierCurveTo(-58, 12, -48, 2, -32, -2);
      },
    },
    74,
  );
  ctx.lineCap = 'round';
  for (const [width, color] of [
    [7, '#f3c55e'],
    [1.2, '#a3702a'],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.quadraticCurveTo(0, 18, 32, 0);
    ctx.stroke();
  }
}

/** Batik from the market: flowers in rows, half a step apart. */
function paintFlowers(ctx: CanvasRenderingContext2D): void {
  for (let row = -1; row < 9; row++) {
    for (let i = -4; i < 5; i++) {
      const [x, y] = [i * 27 + (row % 2) * 13.5, row * 19 + 3];
      ctx.fillStyle = row % 2 ? '#f7d9a0' : '#f2a7c0';
      for (let k = 0; k < 5; k++) {
        const angle = (k * Math.PI * 2) / 5 + row;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle) * 3.7, y + Math.sin(angle) * 3.7, 3.3, 2.1, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a1740';
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,226,170,.7)';
      ctx.fillRect(x + 12.6, y - 0.8, 1.6, 1.6);
    }
  }
}
