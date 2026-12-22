import { TV_TEXT } from '../../../content/tv';
import { clamp, mod, smooth } from '../../../render/math';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { fillScreen, SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';

/** Semut TV: no signal. The ants march past, and a paw keeps missing them. */
export const drawSemut: TvScene = (p, cast, t) => {
  const { parade, banner } = TV_TEXT.semut;
  const march = mod(t * 30, 480) - 250;
  fillScreen(p, '#7d8b93', '#4c5960');
  for (let i = 0; i < 230; i++) {
    const shade = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(8,18,24,.5)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 3 + (i % 4) * 2, 1.7, shade);
  }
  p.rect(0, mod(t * 90, 180) - 20, SCREEN_WIDTH, 20, 'rgba(255,255,255,.16)');
  p.box(0, 124, SCREEN_WIDTH, 26, 0, 'rgba(8,18,24,.45)');
  for (let i = 0; i < parade.length; i++) {
    drawAnt(p, march + i * 43, 122 + Math.sin(t * 12 + i) * 1.4, t + i, parade.charAt(i));
  }
  // Aim, strike, and pretend it was on purpose.
  const phase = mod(t, 1.5) / 1.5;
  const strike =
    phase < 0.62 ? 0 : smooth(clamp((phase - 0.62) / 0.1, 0, 1)) * (1 - smooth(clamp((phase - 0.82) / 0.18, 0, 1)));
  const x = 62 + ((Math.floor(t / 1.5) * 61) % 104);
  p.at(x + Math.sin(t * 30) * (phase > 0.4 && phase < 0.62 ? 1.6 : 0), strike * 62 - 20, () => {
    p.at(0, -34, () => drawPart(p.ctx, cast.forearm), 0, 1.15);
    drawPart(p.ctx, { ...cast.forearm, box: [-20.7, -13.8, 41.4, 82.8] });
  });
  p.at(106, 25, () => p.subtitle(banner, 0, 6, 16, 176), Math.sin(t * 2) * 0.02);
};

function drawAnt(p: FilmPen, x: number, y: number, t: number, letter: string): void {
  const body = '#16100e';
  p.at(x, y, () => {
    for (let i = 0; i < 3; i++) p.line([-7 + i * 6, 4, -10 + i * 6 + Math.sin(t * 14 + i * 2) * 4, 14], body, 1.7);
    p.oval(-14, -1, 9.6, 7.4, body);
    p.oval(-16, -4, 4, 2, 'rgba(255,255,255,.4)');
    p.oval(-1, 1, 5.4, 4.6, body);
    p.oval(11, -2, 7.4, 6.6, body);
    p.oval(9, -4.6, 2.6, 1.5, 'rgba(255,255,255,.4)');
    p.curve([14, -7, 17, -15, 23, -15], body, 1.5);
    p.curve([10, -8, 11, -17, 16, -19], body, 1.5);
    p.line([-3, -3, -3, -18], body, 1.8);
    p.box(-15, -39, 24, 23, 2.5, '#fff3dc');
    p.text(letter, -3, -21, 18, '#c3271b');
  });
}
