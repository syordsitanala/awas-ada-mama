import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { BUTTER, EYE, LINE, PAPER, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { fillScreen, SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';

/** Semut TV: no signal, but the ants still march past. */
export const drawSemut: TvScene = (p, t) => {
  const { parade, banner } = TV_TEXT.semut;
  const march = mod(t * 30, 480) - 250;
  fillScreen(p, '#b9bcc9');
  for (let i = 0; i < 170; i++) {
    const shade = i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(91,70,80,.28)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 4, 2.2, shade);
  }
  p.rect(0, mod(t * 90, 180) - 20, SCREEN_WIDTH, 20, 'rgba(255,255,255,.2)');
  for (let i = 0; i < parade.length; i++) {
    drawAnt(p, march + i * 43, 118 + Math.sin(t * 12 + i) * 1.8, t + i, parade.charAt(i));
  }
  p.at(106, 27, () => p.tile(-70, -15, 140, 30, 9, BUTTER, LINE, 2.3), Math.sin(t * 2) * 0.03);
  p.text(banner, 106, 33, 16, LINE, { maxWidth: 124 });
};

function drawAnt(p: SketchPen, x: number, y: number, t: number, letter: string): void {
  const body = '#9b7488';
  p.at(x, y, () => {
    for (let i = 0; i < 3; i++) p.line([-7 + i * 6, 4, -9 + i * 6 + Math.sin(t * 14 + i * 2) * 4, 15], LINE, 2);
    p.line([-3, -3, -3, -22], LINE, 2.2);
    p.round(-15, -1, 11, 9, body, LINE, 1.9);
    p.round(-1, 1, 7, 6, body, LINE, 1.9);
    p.sketch([17, -13, 20, -22, 26, -24], LINE, 1.8);
    p.sketch([11, -14, 11, -23, 15, -27], LINE, 1.8);
    p.round(14, -4, 12, 11, '#b792a5', LINE, 1.9);
    for (const eye of [11.5, 20]) {
      p.oval(eye, -4, 2, 2.6, EYE);
      p.oval(eye - 0.6, -5, 0.7, 0.9, WHITE);
    }
    p.oval(16, 0.6, 1.5, 1.2, '#f49aab');
    p.tile(-17, -47, 27, 26, 6, PAPER, LINE, 2);
    p.text(letter, -3.5, -27, 19, '#c93f58');
  });
}
