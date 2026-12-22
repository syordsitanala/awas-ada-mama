import { clamp } from '../../../render/math';
import { paintFur } from '../fur';
import { drawPart, paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';

export type LimbParts = {
  /** From the elbow down, paw included. */
  readonly forearm: Part;
  readonly foot: Part;
  readonly tail: Part;
  readonly tailStripe: Part;
};

export const UPPER_ARM = 34;
export const FOREARM = 40;

export function paintLimbs(density: number): LimbParts {
  return {
    forearm: paintPart([-18, -12, 36, 72], density, paintForearm),
    foot: paintPart([-26, -18, 52, 34], density, paintFoot),
    tail: paintPart([-20, -18, 44, 36], density, (ctx) => paintTailPiece(ctx, 0.12)),
    tailStripe: paintPart([-20, -18, 44, 36], density, (ctx) => paintTailPiece(ctx, -0.5)),
  };
}

function paintForearm(ctx: CanvasRenderingContext2D): void {
  paintFur(
    ctx,
    {
      box: [-16, -10, 32, 68],
      shape(c) {
        c.moveTo(-10, -6);
        c.quadraticCurveTo(0, -10, 10, -6);
        c.bezierCurveTo(13, 8, 12, 22, 12, 32);
        c.bezierCurveTo(17, 40, 14, 54, 0, 54);
        c.bezierCurveTo(-14, 54, -17, 40, -12, 32);
        c.bezierCurveTo(-12, 22, -13, 8, -10, -6);
      },
      tones(m) {
        spot(m, -7, 12, 13, 40, LIGHT, 0.34);
        spot(m, 15, 18, 12, 44, DARK, 0.5);
        for (const y of [0, 11, 22]) stripe(m, [-15, y - 2, -2, y + 4, 15, y - 1], 3.4, '#1c1c1c');
        spot(m, 0, 46, 21, 17, LIGHT, 0.75);
        spot(m, 4, 58, 20, 8, DARK, 0.5);
      },
      flow: (x) => Math.PI / 2 - x * 0.02,
      length: 4,
    },
    61,
  );
  paintToes(ctx, 0, 50, 4.6);
}

function paintFoot(ctx: CanvasRenderingContext2D): void {
  paintFur(
    ctx,
    {
      box: [-24, -16, 48, 30],
      shape: (c) => c.ellipse(0, -1, 21, 12, 0, 0, Math.PI * 2),
      tones(m) {
        spot(m, -4, -4, 26, 16, LIGHT, 0.6);
        spot(m, 0, 13, 30, 9, DARK, 0.6);
      },
      flow: (x) => Math.PI / 2 - x * 0.05,
      length: 4,
    },
    62,
  );
  paintToes(ctx, 0, 7, 6.6);
}

export function paintToes(ctx: CanvasRenderingContext2D, x: number, y: number, gap: number): void {
  ctx.lineCap = 'round';
  for (const [width, color] of [
    [2.6, 'rgba(110,50,18,.3)'],
    [1, 'rgba(70,28,10,.85)'],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(x + side * gap * 0.9, y - 7);
      ctx.quadraticCurveTo(x + side * gap * 1.15, y - 3, x + side * gap, y + 1.5);
    }
    ctx.stroke();
  }
}

/** One of many. The hairs point to the tip of the tail, which is on the right. */
function paintTailPiece(ctx: CanvasRenderingContext2D, tone: number): void {
  paintFur(
    ctx,
    {
      box: [-16, -14, 36, 28],
      shape: (c) => c.ellipse(0, 0, 12, 10.5, 0, 0, Math.PI * 2),
      tones(m) {
        m.fillStyle = tone > 0 ? `rgba(255,255,255,${tone})` : `rgba(0,0,0,${-tone})`;
        m.fillRect(-20, -20, 44, 40);
        spot(m, 0, -7, 18, 8, LIGHT, 0.4);
        spot(m, 0, 11, 20, 9, DARK, 0.5);
      },
      flow: (_, y) => y * 0.05,
      length: 7,
    },
    63,
  );
}

type Point = readonly [number, number];

/** Two bones: sleeve and forearm. The elbow points away from the body. */
export function drawArm(
  ctx: CanvasRenderingContext2D,
  { sleeve, forearm }: { readonly sleeve: Part; readonly forearm: Part },
  side: number,
  [sx, sy]: Point,
  [hx, hy]: Point,
  hold?: () => void,
): void {
  const [dx, dy] = [hx - sx, hy - sy];
  const reach = clamp(Math.hypot(dx, dy), 14, UPPER_ARM + FOREARM - 1);
  const toHand = Math.atan2(dy, dx);
  const bend = Math.acos(clamp((UPPER_ARM ** 2 + reach ** 2 - FOREARM ** 2) / (2 * UPPER_ARM * reach), -1, 1));
  const upper = toHand + side * bend;
  const [ex, ey] = [sx + Math.cos(upper) * UPPER_ARM, sy + Math.sin(upper) * UPPER_ARM];
  const lower = Math.atan2(sy + Math.sin(toHand) * reach - ey, sx + Math.cos(toHand) * reach - ex);
  const place = (part: Part, x: number, y: number, angle: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle - Math.PI / 2);
    ctx.scale(side, 1);
    drawPart(ctx, part);
    ctx.restore();
  };
  hold?.();
  place(forearm, ex, ey, lower);
  place(sleeve, sx, sy, upper);
}

export interface TailShape {
  readonly x: number;
  readonly y: number;
  readonly length: number;
  /** Where it starts to point, and how much it turns on the way, in radians. */
  readonly from: number;
  readonly curl: number;
  /** 1 is sleek, 2 is a bottle brush. */
  readonly fat: number;
}

const PIECES = 17;

export function drawTail(ctx: CanvasRenderingContext2D, parts: LimbParts, tail: TailShape): void {
  const { x, y, length, from, curl, fat } = tail;
  const step = length / PIECES;
  const places: [number, number, number][] = [];
  let [px, py] = [x, y];
  for (let i = 0; i < PIECES; i++) {
    // Most of the bend is in the second half.
    const angle = from + curl * (i / PIECES) ** 1.6;
    px += Math.cos(angle) * step;
    py += Math.sin(angle) * step;
    places.push([px, py, angle]);
  }
  for (let i = PIECES - 1; i >= 0; i--) {
    const [tx, ty, ta] = places[i];
    const size = (0.92 - 0.34 * (i / PIECES)) * (1 + (fat - 1) * (0.5 + 0.5 * Math.sin((i / PIECES) * 3)));
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(ta);
    ctx.scale(size * (1 + (fat - 1) * 0.2), size);
    drawPart(ctx, i % 4 === 1 || i === PIECES - 1 ? parts.tailStripe : parts.tail);
    ctx.restore();
  }
}
