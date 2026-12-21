import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { CREAM, INK, WHITE, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import { fillScreen, SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';

/** Semut TV: no signal, but the ants still march past. */
export const drawSemut: TvScene = (p, t) => {
  const march = mod(t * 30, 470) - 240;
  const { parade, banner } = TV_TEXT.semut;

  fillScreen(p, '#8f949c');
  for (let i = 0; i < 170; i++) {
    const shade = Math.random() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(59,36,64,.4)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 4, 2.4, shade);
  }
  p.rect(0, mod(t * 90, 180) - 20, SCREEN_WIDTH, 20, 'rgba(255,255,255,.14)');
  for (let i = 0; i < parade.length; i++) {
    drawAnt(p, march + i * 42, 118 + Math.sin(t * 12 + i) * 2, t, parade.charAt(i));
  }
  p.box(38, 12, 136, 28, 9, YELLOW, INK, 2.6);
  p.text(banner, 106, 32, 16, INK, { maxWidth: 120 });
};

function drawAnt(p: ChibiPen, x: number, y: number, t: number, letter: string): void {
  const body = '#8a4f6b';
  p.at(x, y, () => {
    for (let i = 0; i < 3; i++) {
      p.line([-6 + i * 6, 4, -8 + i * 6 + Math.sin(t * 14 + i * 2) * 4, 15], INK, 2.2);
    }
    p.line([-3, -4, -3, -22], INK, 2.6);
    p.oval(-14, -1, 11, 9, body, INK, 2);
    p.oval(0, 1, 7, 6, body, INK, 2);
    p.line([17, -12, 23, -23], INK, 2);
    p.line([11, -13, 12, -25], INK, 2);
    p.oval(14, -4, 11.5, 10.5, '#a5627f', INK, 2);
    p.oval(11, -5, 3.8, 4.6, WHITE, INK, 1.2);
    p.oval(19.5, -5, 3.4, 4.4, WHITE, INK, 1.2);
    p.oval(12, -4.4, 1.7, 2.1, INK);
    p.oval(20.2, -4.4, 1.6, 2.1, INK);
    p.box(-16, -46, 25, 25, 6, CREAM, INK, 2.2);
    p.text(letter, -3.5, -27, 18, '#e8425a');
  });
}
