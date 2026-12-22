import { createRng } from '../../../engine/rng';
import { paintFur } from '../fur';
import { paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';
import { MUZZLE_BOX, paintMuzzle } from './muzzle';

/** Everything on a cat's head that never changes. One unit is about 1/120 of its width. */
export type FaceParts = {
  readonly skull: Part;
  readonly bristling: Part;
  readonly muzzle: Part;
  /** The one time somebody loses their temper. */
  readonly hiss: Part;
  readonly ear: Part;
  readonly whiskers: Part;
};

export function paintFace(density: number): FaceParts {
  return {
    skull: paintPart([-82, -64, 164, 136], density, (ctx) => paintSkull(ctx, 4.2, 1.2)),
    bristling: paintPart([-92, -76, 184, 156], density, (ctx) => paintSkull(ctx, 13, 1.8)),
    muzzle: paintPart(MUZZLE_BOX, density, (ctx) => paintMuzzle(ctx, false)),
    hiss: paintPart(MUZZLE_BOX, density, (ctx) => paintMuzzle(ctx, true)),
    ear: paintPart([-28, -56, 56, 66], density, paintEar),
    whiskers: paintPart([-6, -34, 86, 74], density, paintWhiskers),
  };
}

/** Short fur, or every hair on end. */
function paintSkull(ctx: CanvasRenderingContext2D, length: number, coarse: number): void {
  paintFur(
    ctx,
    {
      box: [-76, -58, 152, 122],
      shape(c) {
        c.moveTo(0, -47);
        for (const s of [1, -1]) {
          c.bezierCurveTo(...mirror(s, 18, -49, 35, -46, 44, -36));
          c.bezierCurveTo(...mirror(s, 55, -25, 60, -8, 65, 9));
          c.bezierCurveTo(...mirror(s, 70, 29, 61, 45, 42, 52));
          c.bezierCurveTo(...mirror(s, 26, 58, 12, 59, 0, 59));
          if (s > 0) c.moveTo(0, -47);
        }
      },
      tones: paintSkullTones,
      // Away from the bridge of the nose, and a little down.
      flow: (x, y) => Math.atan2(y - 2 + Math.abs(x) * 0.12, x),
      length,
      coarse,
    },
    11,
  );
}

type Six = [number, number, number, number, number, number];

function mirror(side: number, ...[a, b, c, d, e, f]: Six): Six {
  return [side * a, b, side * c, d, side * e, f];
}

function paintSkullTones(m: CanvasRenderingContext2D): void {
  spot(m, -16, -26, 62, 44, LIGHT, 0.3);
  // Round and heavy: dark towards the edges.
  const edge = m.createRadialGradient(-4, 2, 32, 0, 6, 76);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(0.6, 'rgba(0,0,0,.1)');
  edge.addColorStop(1, 'rgba(0,0,0,.58)');
  m.fillStyle = edge;
  m.fillRect(-90, -80, 180, 160);
  spot(m, 0, 62, 70, 26, DARK, 0.4);
  // Cheeks catch the light.
  spot(m, -39, 20, 23, 21, LIGHT, 0.32);
  spot(m, 38, 20, 22, 20, LIGHT, 0.24);
  for (const s of [-1, 1]) {
    spot(m, s * 22, -7, 23, 18, LIGHT, 0.5);
    spot(m, s * 21, 10, 15, 7, LIGHT, 0.3);
    stripe(m, [s * 6.5, -47, s * 7.5, -36, s * 5, -27, s * 8.5, -18], 3, '#202020');
    stripe(m, [s * 14, -46, s * 13.5, -35, s * 12, -27, s * 19, -20], 3.2, '#202020');
    stripe(m, [s * 22, -45, s * 23, -35, s * 24, -29, s * 33, -22], 3.2, '#2c2c2c');
    stripe(m, [s * 34, -39, s * 40, -30, s * 48, -23], 3.8, '#303030');
    stripe(m, [s * 35, -4, s * 45, -9, s * 60, -9], 3.6, '#1a1a1a');
    stripe(m, [s * 33, 4, s * 41, 10, s * 52, 11, s * 64, 8], 3.8, '#1c1c1c');
    stripe(m, [s * 29, 13, s * 34, 25, s * 45, 30, s * 60, 27], 3.8, '#242424');
    stripe(m, [s * 31, 34, s * 40, 41, s * 50, 41], 3.8, '#303030');
  }
  stripe(m, [0, -47, 0.6, -37, 0, -26], 2.6, '#242424');
  // The nose is a ridge.
  spot(m, 0, -4, 9, 22, DARK, 0.16);
  spot(m, 0, 27, 34, 17, LIGHT, 0.5);
}

/** The left ear, standing on the origin. Mirror it for the right one. */
function paintEar(ctx: CanvasRenderingContext2D): void {
  paintFur(
    ctx,
    {
      box: [-26, -52, 52, 60],
      shape(c) {
        c.moveTo(-19, 4);
        c.bezierCurveTo(-20, -16, -15, -34, -7, -43);
        c.bezierCurveTo(-4, -46, 0, -45, 2, -41);
        c.bezierCurveTo(9, -29, 18, -13, 20, 4);
        c.closePath();
      },
      tones(m) {
        spot(m, -14, -24, 18, 34, LIGHT, 0.3);
        spot(m, 14, 0, 18, 26, DARK, 0.4);
      },
      flow: (x, y) => -Math.PI / 2 + x * 0.02 + (y + 20) * 0.004,
      length: 3.8,
    },
    31,
  );
  const inside = ctx.createLinearGradient(-6, -38, 4, 6);
  inside.addColorStop(0, '#c9795a');
  inside.addColorStop(0.5, '#e6a184');
  inside.addColorStop(1, '#7d3f2a');
  ctx.beginPath();
  ctx.moveTo(-11, 5);
  ctx.bezierCurveTo(-12, -12, -9, -26, -4, -34);
  ctx.bezierCurveTo(3, -25, 10, -12, 12, 5);
  ctx.closePath();
  ctx.fillStyle = inside;
  ctx.fill();
  // Tufts grow in from the edges.
  ctx.lineCap = 'round';
  const rng = createRng(33);
  for (let i = 0; i < 150; i++) {
    const side = rng() < 0.62 ? -1 : 1;
    const y = 4 - rng() * 32;
    const edge = side < 0 ? -11.5 + (4 - y) * 0.16 : 12 - (4 - y) * 0.36;
    const reach = (6 + rng() * 8) * (side < 0 ? 1 : 0.7);
    ctx.strokeStyle = ['rgba(255,236,206,.7)', 'rgba(246,190,130,.7)', 'rgba(190,104,58,.6)'][Math.floor(rng() * 3)];
    ctx.lineWidth = 0.35 + rng() * 0.35;
    ctx.beginPath();
    ctx.moveTo(edge, y);
    ctx.quadraticCurveTo(edge - side * reach * 0.4, y - reach * 0.7, edge - side * reach * 0.7, y - reach * 1.2);
    ctx.stroke();
  }
}

/** The right side. Mirror it for the left one. */
function paintWhiskers(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(255,253,246,.92)';
  for (const [y, tipX, tipY, bend] of [
    [-5, 70, -27, -9],
    [-3, 77, -12, -9],
    [0, 78, 5, -7],
    [2, 72, 20, -4],
    [4, 60, 32, 1],
    [5, 43, 37, 4],
  ]) {
    // Thick at the root, thin at the tip.
    ctx.beginPath();
    ctx.moveTo(0, y - 0.62);
    ctx.quadraticCurveTo(tipX * 0.5, (y + tipY) / 2 + bend - 0.4, tipX, tipY);
    ctx.quadraticCurveTo(tipX * 0.5, (y + tipY) / 2 + bend + 0.4, 0, y + 0.62);
    ctx.fill();
  }
}
