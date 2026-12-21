import { INK } from '../palette';
import type { ChibiPen } from '../pen';
import { drawEye, drawMouth, type EyeLook } from './face';

const FUR = '#ffb457';
const BELLY = '#fff4e0';
const SUIT = '#3f7fe0';

/** Kapten Kucing, the show every kid in the village watches. The origin is the middle of his head. */
export function drawKapten(p: ChibiPen, t: number, hot: boolean): void {
  drawCapeAndBody(p, t);
  drawKaptenHead(p, t, hot);
  p.limb([14, 36, 42, 36, 47, 8], 9, FUR, 2.2);
  p.oval(48, 2, 9, 9, BELLY, INK, 2.4);
}

export function drawKaptenHead(p: ChibiPen, t: number, hot: boolean): void {
  p.poly([-31, -12, -33, -44, -8, -27], FUR, INK, 2.8);
  p.poly([31, -12, 33, -44, 8, -27], FUR, INK, 2.8);
  p.poly([-26, -20, -28, -36, -15, -27], '#ff9db0');
  p.poly([26, -20, 28, -36, 15, -27], '#ff9db0');
  p.oval(0, 0, 36, 30, FUR, INK, 2.8);
  p.line([-6, -29, -4, -19], '#d9782f', 3.4);
  p.line([6, -29, 4, -19], '#d9782f', 3.4);
  p.oval(0, 14, 17, 11, BELLY);
  p.box(-33, -13, 66, 22, 10, SUIT, INK, 2.2);

  const eyes: EyeLook = {
    eye: hot ? 'star' : 'open',
    iris: '#2aa56a',
    irisLight: '#dcffb8',
    lookX: 0.5,
    spin: t * 2,
    blink: t % 2.9 < 0.1,
  };
  drawEye(p, -14, -2, 11, -1, eyes);
  drawEye(p, 14, -2, 11, 1, eyes);
  p.poly([-3, 9, 3, 9, 0, 12.5], '#ff6f8d');
  drawMouth(p, 0, 16, hot ? 8 : 6, hot ? 'smile' : 'cat', 1.8);
  for (const side of [-1, 1]) {
    p.line([side * 22, 13, side * 40, 10], INK, 1.6);
    p.line([side * 22, 17, side * 40, 19], INK, 1.6);
  }
}

function drawCapeAndBody(p: ChibiPen, t: number): void {
  const flap = Math.sin(t * 10) * 4;
  p.path(
    (c) => {
      c.moveTo(-10, 24);
      c.quadraticCurveTo(-46, 30 + flap, -62, 58 - flap);
      c.quadraticCurveTo(-34, 60 + flap, -20, 70);
      c.quadraticCurveTo(-6, 54, 12, 26);
      c.closePath();
    },
    '#e8425a',
    INK,
    2.6,
  );
  p.oval(-9, 64, 9, 6, FUR, INK, 2.4);
  p.oval(13, 64, 9, 6, FUR, INK, 2.4);
  p.oval(2, 44, 17, 20, SUIT, INK, 2.6);
  p.star(2, 43, 8, '#ffe14d', INK, 1.6);
  p.limb([-12, 36, -28, 42, -28, 50], 9, FUR, 2.2);
  p.oval(-28, 51, 7, 7, BELLY, INK, 2.2);
}
