import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { drawFace } from '../characters/face';
import { APRICOT, BUTTER, LINE, ROSE, SAGE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawActor, drawCloud, fillScreen, type TvScene } from './scene';

const GREEN = '#a4dba2';
const FROG = '#b9e58c';

/** Pendekar Naga: a frog on a paper dragon that clearly hangs from strings. */
export const drawNaga: TvScene = (p, t) => {
  const headY = 80 + Math.sin(t * 3.4) * 8;
  const bodyY = (i: number) => headY + 12 + Math.sin(t * 4 - i * 0.62) * 10;
  fillScreen(p, '#bfe6f6', '#fdf0d2');
  for (let i = 0; i < 5; i++) {
    const x = mod(i * 74 - t * 34, 370) - 90;
    const top = 96 + ((i * 37) % 22);
    p.blob(
      [x - 6, 156, x + 18, top + 16, x + 44, top, x + 70, top + 16, x + 96, 156],
      i % 2 ? '#a5d2b0' : '#c2e0b8',
      '#7fae90',
      1.8,
    );
  }
  drawCloud(p, mod(190 - t * 18, 280) - 34, 28, 13);
  for (const [x, y] of [
    [52, bodyY(6) - 8],
    [166, headY - 18],
  ]) {
    p.line([x, 0, x, y], '#8d7076', 1.5);
  }
  for (let i = 8; i >= 0; i--) {
    const r = 14.5 - i * 1.1;
    p.poly(
      [146 - i * 15 - 5, bodyY(i) - r + 2, 146 - i * 15, bodyY(i) - r - 8, 146 - i * 15 + 5, bodyY(i) - r + 2],
      APRICOT,
      LINE,
      1.5,
    );
    p.round(146 - i * 15, bodyY(i), r, r * 0.94, i % 2 ? SAGE : GREEN, LINE, 1.8);
  }
  drawFrog(p, 86, bodyY(4) - 32, t);
  p.resize(168, headY + 2, 0.46, () => drawDragonHead(p, t));
  if (t % 2.4 < 1.3) p.shout(TV_TEXT.naga, 58, 30, 19, ROSE);
};

function drawFrog(p: SketchPen, x: number, y: number, t: number): void {
  const swing = -0.5 + Math.sin(t * 6) * 0.35;
  p.at(
    x + 14,
    y + 14,
    () => {
      p.line([0, 0, 26, 0], LINE, 5);
      p.line([3, 0, 25, 0], WHITE, 2.4);
      p.line([4, -4, 4, 4], LINE, 2.4);
    },
    swing,
  );
  drawActor(
    p,
    x,
    y,
    0.34,
    {
      look: { eyes: 'dot', mouth: 'laugh', brows: 'angry', nose: false },
      skin: FROG,
      turn: 0.5,
      clothes: '#8fb3e8',
      sits: true,
      behind: () => {
        for (const side of [-1, 1]) p.round(side * 25, -36, 17, 16, FROG, LINE, 2.6);
        p.blob([-46, -14, -86, -26, -78, -6, -46, -6], ROSE, LINE, 2.4);
      },
      front: () => p.blob([-51, -15, 0, -24, 51, -15, 52, -2, 0, -10, -52, -2], ROSE, LINE, 2.4),
    },
    t,
  );
}

function drawDragonHead(p: SketchPen, t: number): void {
  for (const x of [-26, 12]) p.blob([x - 8, -34, x - 12, -70, x + 4, -64, x + 10, -36], BUTTER, LINE, 2.4);
  p.round(-2, 0, 48, 42, GREEN, LINE, 2.7);
  p.round(40, 18, 30, 22, '#c9ecb8', LINE, 2.6);
  for (const x of [48, 58]) p.oval(x, 10, 2.6, 3, LINE);
  p.at(6, -8, () => drawFace(p, { eyes: 'dot', mouth: 'none', brows: 'raised', nose: false }, 0.2, t));
  p.arc(40, 24, 11, 0.2, 2.6, LINE, 2.4);
  p.sketch([58, 24, 78, 30 + Math.sin(t * 5) * 6, 92, 20], APRICOT, 3);
}
