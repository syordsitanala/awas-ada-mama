import { createRng } from '../../engine/rng';
import { lerp, mod, smooth } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { paintCloth } from './cloth';
import type { Cast } from './characters/cat';
import { paintWood } from './film';
import { drawPart } from './parts';
import { FilmPen } from './pen';
import { DARK, spot } from './soft';

const X = 296;
const Y = 80;
const W = 140;
const H = 122;
/** Top of the sill. */
const SILL = Y + H + 3;
const CURTAIN = { x: X - 22, y: Y - 16, w: 70, h: H + 34 } as const;

/** Panes, frame and sill. Part of the back wall. */
export function paintWindow(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  spot(ctx, X + W / 2 + 6, Y + H / 2 + 8, W * 0.86, H * 0.86, DARK, 0.5);
  const sky = ctx.createLinearGradient(0, Y, 0, Y + H);
  sky.addColorStop(0, '#0b2230');
  sky.addColorStop(0.6, '#174352');
  sky.addColorStop(1, '#3b6a63');
  ctx.save();
  ctx.beginPath();
  ctx.rect(X, Y, W, H);
  ctx.clip();
  p.rect(X, Y, W, H, sky);
  // Roofs, and the lights of the street far out of focus.
  const rng = createRng(17);
  for (let i = 0; i < 26; i++) {
    const [x, y, r] = [X + rng() * W, Y + 26 + rng() * 52, 4 + rng() * 8];
    p.bokeh(x, y, r, ['#ffb545', '#ff7a3c', '#ffe0a0', '#6fd0c0'][i % 4], 0.3 + rng() * 0.4);
  }
  p.poly([X, 176, X + 26, 160, X + 56, 172, X + 82, 156, X + 120, 170, X + W, 162, X + W, 210, X, 210], '#0a1f28');
  p.poly([X + 88, Y, X + 116, Y, X + 66, Y + H, X + 38, Y + H], 'rgba(220,245,240,.07)');
  ctx.restore();
  for (const [x, y, w, h, upright] of [
    [X - 9, Y - 9, W + 18, 10, false],
    [X - 9, Y - 9, 10, H + 14, true],
    [X + W - 1, Y - 9, 10, H + 14, true],
    [X + W / 2 - 3, Y, 6, H, true],
    [X, Y + 46, W, 5, false],
  ] as const) {
    paintWood(ctx, [x, y, w, h], '#cfe0d2', '#7fa39a', x + y, upright);
  }
  paintWood(ctx, [X - 16, SILL, W + 32, 11], '#e6efe2', '#8fb0a5', 4);
  p.rect(X - 16, SILL + 11, W + 32, 3, 'rgba(0,0,0,.3)');
  spot(ctx, X + W / 2, SILL + 20, W * 0.7, 12, DARK, 0.4);
}

/** The paw comes out from behind it. */
export function paintCurtain(scale: number): Sprite {
  return paintSprite(CURTAIN.w, CURTAIN.h, scale, (ctx) => {
    ctx.translate(-CURTAIN.x, -CURTAIN.y);
    const [x, y, h] = [CURTAIN.x + 3, CURTAIN.y + 6, CURTAIN.h - 10];
    paintCloth(
      ctx,
      {
        box: [x, y, 52, h],
        color: '#d9803a',
        weave: 0.8,
        folds: [4, 14, 25, 37].map((dx) => [[x + dx, y - 20, x + dx + 3, y + 70, x + dx - 1, y + h + 20], 6] as const),
        shape(c) {
          c.moveTo(x, y);
          c.lineTo(x + 50, y);
          c.bezierCurveTo(x + 47, y + 44, x + 36, y + 80, x + 41, y + h);
          c.lineTo(x + 1, y + h);
          c.closePath();
        },
      },
      81,
    );
    paintWood(ctx, [CURTAIN.x, CURTAIN.y + 2, CURTAIN.w, 6], '#b98a52', '#5e3b1c', 82);
  });
}

/**
 * A paw pushes a glass of tea along the sill, a little every few seconds. At 21:00 it reaches the edge: that is
 * the time left.
 */
export function drawWindowClock(
  p: FilmPen,
  cast: Cast,
  curtain: Sprite,
  { progress, late }: { readonly progress: number; readonly late: boolean },
  t: number,
): void {
  const { ctx } = p;
  const pace = late ? 1.1 : 2.6;
  const push = mod(t, pace) / pace;
  // Wind up, push, rest.
  const nudge = push < 0.16 ? -5 * smooth(push / 0.16) : push < 0.26 ? lerp(-5, 0, (push - 0.16) / 0.1) : 0;
  const glass = X + 52 + progress * (W - 44);
  const paw = glass - 11 + nudge;
  const wobble = push > 0.24 ? Math.sin((push - 0.24) * 40) * Math.exp(-(push - 0.24) * 7) : 0;
  const danger = late ? 0.13 : 0.05;
  // It is as long as it has to be. The stripes move along with the paw.
  for (let i = Math.floor((paw - 32 - X - 20) / 7); i >= 0; i--) {
    const x = paw - 32 - i * 7;
    const fur = i % 2 ? cast.tailStripe : cast.tail;
    p.at(x, SILL - 9 + Math.sin(i * 0.8 + t * 1.6) * 0.5, () => drawPart(ctx, fur), 0, 0.62, 0.53);
  }
  p.at(paw - 24, SILL - 9, () => drawPart(ctx, cast.forearm), -Math.PI / 2, 0.52);
  p.at(glass + 7, SILL, () => drawGlass(p), Math.abs(wobble) * danger + (late ? 0.03 : 0));
  ctx.drawImage(curtain, CURTAIN.x, CURTAIN.y, CURTAIN.w, CURTAIN.h);
}

/** Iced tea. The origin is the corner it tips over. */
function drawGlass(p: FilmPen): void {
  p.poly([-15, -26, 1, -26, 0, 0, -14, 0], 'rgba(225,245,240,.34)');
  p.poly([-14.4, -20, 0.4, -20, -0.4, -1.4, -13.6, -1.4], '#c8641c');
  p.poly([-14.4, -20, -8, -20, -8.4, -1.4, -13.6, -1.4], '#ef9a3a');
  p.rect(-14.4, -21, 14.8, 1.8, '#ffc46a');
  p.box(-11, -19, 5, 5, 1, 'rgba(255,245,225,.6)');
  p.rect(-12.6, -24, 1.7, 21, 'rgba(255,255,255,.75)');
  p.rect(-15, -26.6, 16, 1.2, 'rgba(255,255,255,.7)');
}
