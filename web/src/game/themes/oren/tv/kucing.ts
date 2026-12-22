import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { drawArm } from '../characters/arms';
import type { Troupe } from '../characters/cat';
import { AMBER, LASER } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawActor, fillScreen, type TvScene } from './scene';

/** Kapten Kucing flies. He is clearly lying on a stool. During Adegan Seru his eyes shoot. */
export const drawKucing: TvScene = (p, cast, t, hot) => {
  if (hot) fillScreen(p, '#b3261a', '#ffb347');
  else fillScreen(p, '#3f8fd6', '#cfeefc');
  const speed = hot ? 190 : 34;
  for (let i = 0; i < 5; i++) {
    const x = mod(i * 67 - t * speed * (1 + (i % 3) * 0.3), 300) - 44;
    drawCottonCloud(p, x, 24 + ((i * 41) % 92), 13 + (i % 3) * 4, hot);
  }
  const shake = hot ? Math.sin(t * 60) * 1.6 : 0;
  drawVillain(p, 182, 66 + Math.sin(t * 3) * 3, t, hot);
  drawStool(p);
  p.at(0, shake, () => drawKapten(p, cast, t, hot));
  if (!hot) return;
  p.shout(TV_TEXT.kucing.meow, 106, 30 + Math.sin(t * 24) * 1.4, 21, AMBER, 192);
};

function drawKapten(p: FilmPen, cast: Troupe, t: number, hot: boolean): void {
  const { ctx } = p;
  const beat = onTwos(t);
  // A bath towel, held by a clothes peg.
  const wave = (i: number) => Math.sin(t * (hot ? 16 : 6) - i * 1.3) * (3 + i * 2);
  p.path((c) => {
    c.moveTo(88, 66);
    c.bezierCurveTo(60, 46 + wave(1), 34, 52 + wave(2), 2, 40 + wave(3));
    c.lineTo(-2, 84 + wave(3));
    c.bezierCurveTo(30, 88 + wave(2), 58, 80 + wave(1), 84, 90);
  }, '#e8402f');
  for (const dy of [9, 32]) {
    p.path(
      (c) => {
        c.moveTo(84, 66 + dy * 0.6);
        c.bezierCurveTo(58, 48 + dy + wave(1), 32, 52 + dy + wave(2), 1, 42 + dy + wave(3));
      },
      null,
      'rgba(255,240,220,.85)',
      3,
    );
  }
  for (const [x, y] of [
    [16, 100],
    [22, 90],
  ]) {
    p.at(x, y + Math.sin(beat * 5 + x) * 2, () => drawPart(ctx, cast.foot), 1.5, 0.6);
  }
  p.at(92, 88, () => drawPart(ctx, cast.shirt), Math.PI / 2 - 0.06, 0.5, 0.62);
  // Straight ahead, from behind the chin.
  const paw = [74, 2 + Math.sin(beat * 4) * 3] as const;
  for (const half of ['upper', 'lower'] as const) {
    p.at(106, 89, () => drawArm(ctx, cast.shirtArm, half, 1, [0, 0], paw), 0, 0.76);
  }
  drawActor(
    p,
    cast,
    110,
    70,
    0.56,
    {
      tilt: -0.05,
      head: { turn: 0.45, lookX: 0.8, open: hot ? 1.25 : 0.86, pupil: hot ? 0 : 0.4, brow: hot ? 1 : 0.4 },
      options: { over: () => p.at(3, 0, () => drawPart(ctx, cast.mask)) },
    },
    t,
  );
  p.at(92, 90, () => p.box(-2.6, -8, 5.2, 16, 1.6, '#ffd66b'), 0.5);
  if (hot) drawBeams(p, t);
}

/** Two red beams, much too thick for a children's programme. */
function drawBeams(p: FilmPen, t: number): void {
  p.ctx.globalCompositeOperation = 'lighter';
  for (const [x, y] of [
    [101, 66],
    [124, 66],
  ]) {
    const end = 62 + Math.sin(t * 40) * 3;
    p.line([x, y, 184, end], 'rgba(255,42,26,.6)', 9 + Math.sin(t * 50) * 2);
    p.line([x, y, 184, end], '#ffd2c4', 3);
    p.glow(x, y, 20, LASER, 0.9);
  }
  p.glow(184, 62, 48, '#ffb545', 0.95);
  p.ctx.globalCompositeOperation = 'source-over';
}

/** Cotton wool on a string. */
function drawCottonCloud(p: FilmPen, x: number, y: number, r: number, hot: boolean): void {
  p.line([x, 0, x, y], 'rgba(20,30,40,.35)', 0.8);
  const color = hot ? '#ffd9a0' : '#ffffff';
  p.oval(x + 2, y + r * 0.55, r * 1.7, r * 0.5, 'rgba(40,70,100,.22)');
  for (const [dx, dy, size] of [
    [-0.95, 0.2, 0.62],
    [0.95, 0.24, 0.58],
    [0, 0, 0.9],
  ]) {
    p.oval(x + dx * r, y + dy * r, r * size, r * size * 0.86, color);
  }
}

function drawStool(p: FilmPen): void {
  for (const [from, to] of [
    [48, 40],
    [80, 88],
  ]) {
    p.line([from, 118, to, 156], '#5b3314', 6);
    p.line([from - 1, 118, to - 1, 156], '#a86a34', 2.4);
  }
  p.box(36, 111, 58, 9, 3, '#8a5426');
  p.box(36, 111, 58, 3, 1.5, '#d09a5c');
}

/** Homework, cut out of cardboard, on a stick. */
function drawVillain(p: FilmPen, x: number, y: number, t: number, hit: boolean): void {
  p.at(
    x,
    y,
    () => {
      p.line([0, 20, 4, 120], '#c49a5c', 4);
      p.box(-23, -28, 50, 58, 2, 'rgba(0,0,0,.3)');
      p.box(-25, -31, 50, 58, 2, hit ? '#ffe9a0' : '#fffaf0');
      for (let i = 0; i < 3; i++) p.rect(-19, 6 + i * 6, 38 - i * 7, 1.6, '#9db4c4');
      p.text(TV_TEXT.kucing.villain, 0, -11, 19, '#c3271b');
      for (const side of [-1, 1]) {
        p.oval(side * 8, -2, 4.6, 4.6, '#fff', '#22303a', 1.4);
        p.oval(side * 8 - 1.4, -1.4, 2, 2, '#22303a');
        p.line([side * 13, -10, side * 4, -6.5], '#22303a', 2);
      }
    },
    hit ? Math.sin(t * 34) * 0.22 + 0.2 : Math.sin(t * 2.4) * 0.09,
    0.94,
  );
}
