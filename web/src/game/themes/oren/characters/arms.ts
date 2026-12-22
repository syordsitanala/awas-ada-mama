import { paintCloth, paintStitches, type Cloth } from '../cloth';
import { paintFur } from '../fur';
import { drawPart, paintPart, type Box, type Part } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';
import { paintToes } from './limbs';

export type Point = readonly [number, number];

/** From the shoulder to the elbow, and from there to the middle of the paw. */
const UPPER_ARM = 32;
const FOREARM = 42;
/** Radius of the bend in the elbow. */
const ELBOW = 10;
/** An arm hangs straight down from the shoulder, which is the origin. */
const BOX: Box = [-27, -16, 54, 110];

export interface Sleeve {
  readonly color: string;
  readonly pattern?: Cloth['pattern'];
  /** How far it reaches. The elbow is at 32, the paw starts at 64. */
  readonly cuff: number;
  /** Half its width at the end. */
  readonly flare?: number;
  /** A plain band along the end. */
  readonly trim?: string;
  /** White cloth only looks dirty in deep shade. */
  readonly pale?: boolean;
}

/** The head goes in between: the shoulders are behind the chin, the paws in front of it. */
export type Half = 'upper' | 'lower';

/** Fur only. Every arm with a sleeve starts from this one. */
export function paintBareArm(density: number): Part {
  return paintPart(BOX, density, (ctx) => {
    paintFur(
      ctx,
      {
        box: [-20, 6, 40, 86],
        shape(c) {
          c.moveTo(-12.5, 8);
          c.lineTo(12.5, 8);
          c.bezierCurveTo(13, 30, 10.8, 48, 11, 62);
          c.bezierCurveTo(17.5, 67, 17.5, 88, 0, 89);
          c.bezierCurveTo(-17.5, 88, -17.5, 67, -11, 62);
          c.bezierCurveTo(-10.8, 48, -13, 30, -12.5, 8);
        },
        tones(m) {
          spot(m, -6, 40, 12, 58, LIGHT, 0.34);
          spot(m, 15, 44, 11, 60, DARK, 0.5);
          for (const y of [17, 29, 41, 53]) stripe(m, [-15, y - 2, -2, y + 4, 15, y - 1], 3.5, '#1c1c1c');
          spot(m, 0, 78, 21, 17, LIGHT, 0.75);
          spot(m, 4, 94, 21, 8, DARK, 0.5);
        },
        flow: (x) => Math.PI / 2 - x * 0.02,
        length: 4,
      },
      61,
    );
    paintToes(ctx, 0, 84.5, 4.8);
  });
}

/** One arm of a costume. The top fades out, so the sleeve grows out of the shirt below it, wherever the arm points. */
export function paintArm(density: number, bare: Part, sleeve: Sleeve): Part {
  return paintPart(BOX, density, (ctx) => {
    ctx.imageSmoothingQuality = 'high';
    drawPart(ctx, bare);
    // The sleeve keeps the light off the fur.
    ctx.globalCompositeOperation = 'source-atop';
    const shade = ctx.createLinearGradient(0, sleeve.cuff, 0, sleeve.cuff + 15);
    shade.addColorStop(0, 'rgba(56,18,4,.72)');
    shade.addColorStop(1, 'rgba(56,18,4,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(-27, 0, 54, 94);
    ctx.globalCompositeOperation = 'source-over';
    paintSleeve(ctx, sleeve);
    ctx.globalCompositeOperation = 'destination-out';
    const seam = ctx.createLinearGradient(0, -8, 0, 9);
    seam.addColorStop(0, '#000');
    seam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = seam;
    ctx.fillRect(-27, -16, 54, 25);
  });
}

export function paintSleeve(ctx: CanvasRenderingContext2D, sleeve: Sleeve): void {
  const { color, pattern, cuff, flare = 17, trim, pale } = sleeve;
  const folds = [10, cuff - 18].map((y): NonNullable<Cloth['folds']>[number] => [
    [-19, y, -2, y + 13, 18, y + 2],
    cuff > 34 ? 4 : 3,
  ]);
  const cloth = { box: [-26, -16, 52, cuff + 24], color, pattern, weave: 1, folds } as const;
  paintCloth(ctx, { ...cloth, shape: (c) => traceSleeve(c, sleeve) }, 72);
  if (trim) {
    ctx.save();
    ctx.beginPath();
    traceSleeve(ctx, sleeve);
    ctx.clip();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-flare, cuff);
    ctx.quadraticCurveTo(0, cuff + 6, flare, cuff);
    ctx.stroke();
    ctx.restore();
  }
  // Round, with dark sides that set it off from the shirt.
  const sides = ctx.createLinearGradient(-flare - 1, 0, flare + 1, 0);
  for (const [at, alpha] of [
    [0, 0.42],
    [0.2, 0.08],
    [0.4, 0],
    [0.66, 0.06],
    [1, 0.52],
  ]) {
    sides.addColorStop(at, `rgba(${DARK},${pale ? alpha * 0.4 : alpha})`);
  }
  ctx.fillStyle = sides;
  ctx.beginPath();
  traceSleeve(ctx, sleeve);
  ctx.fill();
  paintStitches(
    ctx,
    (c) => {
      c.moveTo(1 - flare, cuff - 3.6);
      c.quadraticCurveTo(0, cuff + 2, flare - 1, cuff - 3.6);
    },
    'rgba(0,0,0,.35)',
  );
}

function traceSleeve(c: CanvasRenderingContext2D, { cuff, flare = 17 }: Sleeve): void {
  c.moveTo(-10, -12);
  c.quadraticCurveTo(0, -16, 10, -12);
  c.bezierCurveTo(16, 0, flare + 1, cuff * 0.5, flare, cuff);
  c.quadraticCurveTo(0, cuff + 6, -flare, cuff);
  c.bezierCurveTo(-flare - 1, cuff * 0.5, -16, 0, -10, -12);
}

/** Where the paw is once the elbow has turned by `turn`, for an arm that starts out along the x axis. */
function pawAt(turn: number): Point {
  const lost = (ELBOW * turn) / 2;
  return [
    UPPER_ARM - lost + ELBOW * Math.sin(turn) + (FOREARM - lost) * Math.cos(turn),
    ELBOW * (1 - Math.cos(turn)) + (FOREARM - lost) * Math.sin(turn),
  ];
}

/** How much the elbow has to turn to bring the paw this close to the shoulder. */
function turnFor(distance: number): number {
  let [low, high] = [0, 3.7];
  for (let i = 0; i < 12; i++) {
    const turn = (low + high) / 2;
    if (Math.hypot(...pawAt(turn)) > distance) low = turn;
    else high = turn;
  }
  return low;
}

/**
 * Bends the picture of an arm from the shoulder to the paw. The elbow is round and points away from the body, or down.
 * `side` is -1 for the arm on the left and 1 for the one on the right.
 */
export function drawArm(
  ctx: CanvasRenderingContext2D,
  arm: Part,
  half: Half,
  side: number,
  [sx, sy]: Point,
  [px, py]: Point,
): void {
  const [dx, dy] = [px - sx, py - sy];
  const turn = turnFor(Math.hypot(dx, dy));
  const [reachX, reachY] = pawAt(turn);
  const way = dy * side - dx * 0.8 > 0 ? 1 : -1;
  let [x, y, angle] = [sx, sy, Math.atan2(dy, dx) - way * Math.atan2(reachY, reachX)];
  const { image, box } = arm;
  const [left, top, width, height] = box;
  const density = image.height / height;
  const advance = (length: number) => {
    x += Math.cos(angle) * length;
    y += Math.sin(angle) * length;
  };
  /** Some rows of the picture, with row `at` on the point we have reached. */
  const rows = (from: number, to: number, at: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle - Math.PI / 2);
    const [start, tall] = [(from - top) * density, (to - from) * density];
    ctx.drawImage(image, 0, start, image.width, tall, left, from - at, width, to - from);
    ctx.restore();
  };

  const upper = half === 'upper';
  const elbow = UPPER_ARM - (ELBOW * turn) / 2;
  if (upper) rows(top, elbow + 1, 0);
  advance(elbow);
  const steps = Math.ceil(turn / 0.14);
  const [bend, step] = [turn / steps, (ELBOW * turn) / steps];
  for (let i = 0; i < steps; i++) {
    angle += (way * bend) / 2;
    advance(step / 2);
    const middle = elbow + step * (i + 0.5);
    // On the outside of the bend the rows fan out, so they have to overlap.
    const spread = step / 2 + bend * 10 + 0.8;
    if (upper) rows(middle - spread, middle + spread, middle);
    advance(step / 2);
    angle += (way * bend) / 2;
  }
  const rest = elbow + ELBOW * turn;
  if (!upper) rows(rest - 1, top + height, rest);
}
