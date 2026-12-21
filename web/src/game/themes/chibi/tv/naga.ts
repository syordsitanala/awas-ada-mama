import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { drawBust } from '../characters/bust';
import { drawEye, drawMouth, type EyeLook } from '../characters/face';
import { BANGS, hairTop, headband } from '../characters/hair';
import { INK, SKIN, WHITE, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import { drawCloud, fillScreen, type TvScene } from './scene';

const GREEN = '#52c27a';
/** Glow left over from a cheap green screen. */
const HALO = '#4dff62';
const front = hairTop(BANGS, '#2f2a45', headband);

/** Pendekar Naga: a hero on a dragon that clearly hangs from strings. */
export const drawNaga: TvScene = (p, t) => {
  const headY = 78 + Math.sin(t * 3.4) * 9;
  const bodyY = (i: number) => headY + 12 + Math.sin(t * 4 - i * 0.62) * 11;

  fillScreen(p, '#9ad8ff');
  for (let i = 0; i < 5; i++) {
    const x = mod(i * 74 - t * 42, 370) - 90;
    p.poly([x, 152, x + 44, 90 + ((i * 37) % 24), x + 90, 152], i % 2 ? '#6fb37c' : '#8cc98f', INK, 2.2);
  }
  drawCloud(p, mod(190 - t * 20, 270) - 30, 30, 13);
  p.line([58, 0, 58, bodyY(6) - 8], WHITE, 1.8);
  p.line([164, 0, 164, headY - 14], WHITE, 1.8);

  for (let i = 8; i >= 0; i--) p.oval(148 - i * 15, bodyY(i), 18 - i * 1.1, 17 - i * 1.1, HALO);
  p.oval(172, headY + 4, 26, 22, HALO);
  for (let i = 8; i >= 0; i--) {
    p.oval(148 - i * 15, bodyY(i), 14 - i * 1.1, 13 - i * 1.1, i % 2 ? '#3fae66' : GREEN, INK, 2);
  }

  const seat = bodyY(4);
  p.line([102, seat - 18, 122, seat - 44], INK, 5.6);
  p.line([102, seat - 18, 122, seat - 44], '#eaf4ff', 2.8);
  drawBust(p, 88, seat - 32, 14, '#e8425a', t, {
    eye: 'open',
    mouth: 'smile',
    brow: 'down',
    iris: '#5a4632',
    lookX: 1,
    front,
  });
  p.oval(101, seat - 17, 3.6, 3.6, SKIN, INK, 1.5);

  p.at(168, headY + 4, () => drawDragonHead(p));
  if (t % 2.4 < 1.3) p.shout(TV_TEXT.naga, 58, 30, 15, '#ffe14d', 5.4);
};

function drawDragonHead(p: ChibiPen): void {
  const eyes: EyeLook = { eye: 'open', iris: '#d9542b', irisLight: '#ffe08a', lookX: 1 };
  p.poly([-10, -13, -17, -32, -1, -18], YELLOW, INK, 2);
  p.poly([5, -16, 11, -34, 15, -12], YELLOW, INK, 2);
  p.oval(0, 0, 21, 18, GREEN, INK, 2.4);
  p.oval(17, 6, 14, 10, '#9be8ae', INK, 2.2);
  drawEye(p, -5, -4, 9, -1, eyes);
  drawEye(p, 11, -6, 8, 1, eyes);
  p.oval(23, 3, 1.8, 1.8, INK);
  p.oval(28, 4, 1.6, 1.6, INK);
  drawMouth(p, 17, 11, 6, 'cat', 1.6);
}
