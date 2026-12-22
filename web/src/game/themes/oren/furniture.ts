import { ROOM_TEXT } from '../../content/room';
import { createRng } from '../../engine/rng';
import type { Troupe } from './characters/cat';
import { paintCloth, paintStitches } from './cloth';
import { paintClaws, paintWood } from './film';
import { drawPart } from './parts';
import { FilmPen } from './pen';
import { DARK, LIGHT, spot } from './soft';

/** Top left of the TV picture. */
export const SCREEN = { x: 620, y: 160 } as const;
/** Top of the TV: warm, and exactly as wide as a cat. */
export const TV_TOP = 138;

/** Cabinet with the biscuit tin, and the TV without its picture. */
export function paintTvCorner(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  spot(ctx, 744, 474, 200, 26, DARK, 0.7);
  spot(ctx, 760, 260, 210, 150, DARK, 0.45);
  paintWood(ctx, [592, 356, 304, 118], '#8a5730', '#4d2a12', 61);
  p.rect(604, 372, 92, 90, '#1d0f08');
  paintTin(p, 650, 456);
  paintWood(ctx, [706, 372, 180, 90], '#7a4925', '#5a3318', 62);
  paintClaws(ctx, 730, 380, 44, 'rgba(236,196,140,.8)');
  paintWood(ctx, [584, 348, 320, 13], '#c08850', '#7a4a22', 63);
  p.rect(584, 361, 320, 4, 'rgba(0,0,0,.35)');
  paintTv(ctx, p);
}

/** Nobody has ever found biscuits in one of these. */
function paintTin(p: FilmPen, x: number, bottom: number): void {
  const { ctx } = p;
  const side = ctx.createLinearGradient(x - 36, 0, x + 36, 0);
  side.addColorStop(0, '#f26a4a');
  side.addColorStop(0.25, '#ff8c62');
  side.addColorStop(1, '#7d1f16');
  p.rect(x - 36, bottom - 44, 72, 44, side);
  p.oval(x, bottom, 36, 6, '#7d1f16');
  p.box(x - 38, bottom - 53, 76, 12, 4, '#ffc06a');
  p.oval(x, bottom - 52, 38, 6, '#ffe0a4');
  p.box(x - 32, bottom - 36, 64, 26, 5, '#fff0d2');
  p.text(ROOM_TEXT.tin.label, x, bottom - 23, 12.5, '#a5301f', { maxWidth: 58 });
  p.text(ROOM_TEXT.tin.truth, x, bottom - 13.5, 8.6, '#6b3a1c', { maxWidth: 58 });
}

function paintTv(ctx: CanvasRenderingContext2D, p: FilmPen): void {
  // Feet, then the shell.
  for (const x of [640, 820]) p.box(x, 340, 30, 12, 3, '#0a0d10');
  p.box(598, 138, 290, 210, 17, '#0c1013');
  const shell = ctx.createLinearGradient(598, 138, 888, 348);
  shell.addColorStop(0, '#5d666e');
  shell.addColorStop(0.14, '#3a4249');
  shell.addColorStop(0.6, '#262c32');
  shell.addColorStop(1, '#14181c');
  p.box(600, 139, 285, 206, 15, shell);
  const rng = createRng(64);
  for (let i = 0; i < 900; i++) {
    p.rect(602 + rng() * 280, 142 + rng() * 200, 1, 1, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.16)');
  }
  p.box(603, 142, 279, 5, 2.5, 'rgba(255,255,255,.2)');
  p.box(609, 149, 234, 172, 20, '#08090b');
  p.box(613, 153, 226, 164, 18, null, 'rgba(255,255,255,.1)', 1.4);
  // Speaker, buttons, and a place for the channel number.
  p.box(848, 152, 31, 28, 4, '#07080a');
  for (let i = 0; i < 11; i++) p.box(851, 254 + i * 6, 25, 2.8, 1.4, '#0a0c0e');
  for (const x of [640, 654, 668]) p.box(x, 329, 9, 5, 2, '#0a0c0e');
  // Aluminium that catches one channel out of five.
  p.oval(742, 140, 30, 5, '#0a0c0e');
}

/** Wigs, and the denim jacket for special occasions. */
export function paintWardrobe(ctx: CanvasRenderingContext2D, cast: Troupe): void {
  const p = new FilmPen(ctx);
  spot(ctx, 934, 402, 40, 9, DARK, 0.6);
  paintWood(ctx, [926, 104, 7, 298], '#b07a42', '#5d3516', 71, true);
  for (const side of [-1, 1]) {
    p.curve([929, 122, 929 + side * 14, 124, 929 + side * 21, 110], '#8a5a2c', 5);
    p.curve([929, 396, 929 + side * 12, 396, 929 + side * 24, 404], '#6d431d', 6);
  }
  p.at(908, 158, () => drawPart(ctx, cast.bob), 0.06, 0.36);
  p.at(950, 154, () => drawPart(ctx, cast.bowlCut), -0.08, 0.3);
  for (const side of [-1, 1]) {
    p.at(929 + side * 25, 212, () => drawPart(ctx, cast.jacketSleeve), side * -0.16, 0.56, 1.25);
  }
  p.at(929, 200, () => drawPart(ctx, cast.jacket), 0.02, 0.54, 0.72);
}

/** Homework, still inside. */
export function paintBackpack(ctx: CanvasRenderingContext2D): void {
  spot(ctx, 306, 444, 52, 11, DARK, 0.7);
  paintCloth(
    ctx,
    {
      box: [264, 340, 84, 106],
      color: '#7a4fb0',
      weave: 0.9,
      folds: [
        [[270, 362, 300, 378, 344, 360], 5],
        [[268, 400, 290, 414, 300, 408], 4],
      ],
      shape(c) {
        c.moveTo(270, 442);
        c.bezierCurveTo(262, 400, 264, 356, 284, 346);
        c.quadraticCurveTo(306, 336, 328, 346);
        c.bezierCurveTo(348, 356, 350, 400, 342, 442);
        c.quadraticCurveTo(306, 449, 270, 442);
      },
    },
    72,
  );
  const p = new FilmPen(ctx);
  p.curve([294, 344, 306, 324, 318, 344], '#4c2c78', 5);
  p.box(278, 394, 56, 42, 9, 'rgba(40,16,74,.45)');
  p.box(277, 391, 56, 42, 9, '#8d62c4');
  paintStitches(ctx, (c) => c.roundRect(280, 394, 50, 36, 7), 'rgba(236,214,255,.8)');
  p.line([282, 382, 330, 382], '#4c2c78', 3.4);
  p.line([282, 381, 330, 381], '#d6b8ff', 1);
  p.box(300, 380, 6, 12, 2, '#e6b84f');
  spot(ctx, 290, 366, 26, 22, LIGHT, 0.22);
}
