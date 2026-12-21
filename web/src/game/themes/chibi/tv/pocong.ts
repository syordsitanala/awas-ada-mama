import { TV_TEXT } from '../../../content/tv';
import { drawEye, drawMouth, type EyeLook } from '../characters/face';
import { INK } from '../palette';
import type { ChibiPen } from '../pen';
import { fillScreen, verticalFade, type TvScene } from './scene';

const CLOTH = '#fbf6ff';
const FOLD = '#d3c6ea';
const ROPE = '#b79fdc';

/** Pocong Curhat: a lonely ghost who is tired of hopping. */
export const drawPocong: TvScene = (p, t) => {
  const hop = Math.abs(Math.sin(t * 3));
  fillScreen(p, verticalFade(p, '#2b2c63', '#7a68b8'));
  for (let i = 0; i < 9; i++) p.sparkle(16 + i * 24, 14 + ((i * 31) % 46), 3 + Math.sin(t * 3 + i), '#fff3c0');
  p.oval(182, 76, 15, 15, '#fff3c0', INK, 2);
  p.oval(177, 72, 3, 3, 'rgba(230,190,110,.6)');
  p.oval(187, 81, 4, 4, 'rgba(230,190,110,.6)');
  p.poly([128, 130, 128, 98, 136, 88, 144, 98, 144, 130], '#8b86c4', INK, 2);
  p.poly([164, 134, 164, 108, 171, 100, 178, 108, 178, 134], '#8b86c4', INK, 2);
  p.oval(106, 152, 156, 28, '#4a4588');
  p.oval(58, 136, 26 * (1 - 0.35 * hop), 5, 'rgba(30,20,60,.45)');

  const squash = 0.07 * (1 - hop);
  p.at(58, 136 - hop * 18, () => drawGhost(p, t), 0, 1 + squash, 1 - squash);
  p.speech(TV_TEXT.pocong[Math.floor(t / 2.4) % 3], 144, 34, 13.5, 92, 64, 104);
};

function drawGhost(p: ChibiPen, t: number): void {
  const eyes: EyeLook = { eye: 'cry', iris: '#6a5ad0', irisLight: '#d8ccff', lookX: 0.4, blink: t % 3.3 < 0.1 };
  p.at(
    0,
    0,
    () => {
      p.poly([-13, -6, -19, 4, 0, 0, 19, 4, 13, -6], CLOTH, INK, 2.4);
      p.poly([-6, -97, -15, -112, 0, -105, 15, -112, 6, -97], CLOTH, INK, 2.4);
      p.path(
        (c) => {
          c.moveTo(-13, -6);
          c.bezierCurveTo(-30, -26, -37, -50, -30, -70);
          c.bezierCurveTo(-24, -90, -10, -93, -6, -98);
          c.lineTo(6, -98);
          c.bezierCurveTo(10, -93, 24, -90, 30, -70);
          c.bezierCurveTo(37, -50, 30, -26, 13, -6);
          c.closePath();
        },
        CLOTH,
        INK,
        2.8,
      );
      p.curve([-27, -34, 0, -22, 27, -34], FOLD, 2.4);
      p.curve([-20, -20, 0, -10, 20, -20], FOLD, 2.4);
      p.line([-7, -97, 7, -97], ROPE, 4);
      p.line([-13, -6, 13, -6], ROPE, 4);
      p.oval(1, -62, 23, 21, '#e6defb', INK, 2);
      drawEye(p, -8, -62, 8.5, -1, eyes);
      drawEye(p, 11, -62, 8.5, 1, eyes);
      p.oval(-15, -52, 4, 2.6, 'rgba(255,96,140,.5)');
      p.oval(18, -52, 4, 2.6, 'rgba(255,96,140,.5)');
      drawMouth(p, 1.5, -49, 5, 'wave', 1.8);
    },
    Math.sin(t * 3) * 0.06,
  );
}
