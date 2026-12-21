import { TV_TEXT } from '../../../content/tv';
import { drawFace } from '../characters/face';
import { LINE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawMoon } from '../window';
import { fillScreen, type TvScene } from './scene';

const CLOTH = '#fffdf8';
const FOLD = '#d5cdeb';

/** Pocong Curhat: a lonely ghost who is tired of hopping. */
export const drawPocong: TvScene = (p, t) => {
  const hop = Math.abs(Math.sin(t * 3));
  fillScreen(p, '#8b87cf', '#dcc7ee');
  for (let i = 0; i < 9; i++) p.twinkle(14 + i * 24, 14 + ((i * 31) % 46), 4 + Math.sin(t * 3 + i), '#fff6cf');
  p.resize(184, 82, 0.32, () => drawMoon(p, 0.1, t));
  p.round(106, 158, 160, 34, '#a99bd8', LINE, 2);
  for (const [x, y, h] of [
    [120, 132, 24],
    [152, 138, 20],
  ]) {
    p.blob([x - 10, y, x - 10, y - h * 0.6, x, y - h, x + 10, y - h * 0.6, x + 10, y], '#c4bbea', LINE, 1.9);
    p.sketch([x - 4, y - h * 0.5, x + 4, y - h * 0.5], '#9385c8', 1.6);
  }
  p.oval(54, 139, 25 * (1 - 0.35 * hop), 4.6, 'rgba(91,70,120,.35)');
  const squash = 0.09 * (1 - hop);
  p.at(54, 139 - hop * 18, () => drawGhost(p, t), Math.sin(t * 3) * 0.06, 1 + squash, 1 - squash);
  p.speech(TV_TEXT.pocong[Math.floor(t / 2.4) % 3], 142, 32, 13, 90, 64, 104);
};

/** The origin is where it stands. */
function drawGhost(p: SketchPen, t: number): void {
  p.blob([-7, -92, -15, -106, -3, -101, 5, -108, 8, -102, 16, -104, 7, -92], CLOTH, LINE, 2.2);
  p.blob([0, -96, 18, -90, 31, -66, 30, -34, 15, -6, 0, -2, -15, -6, -30, -34, -31, -66, -18, -90], CLOTH, LINE, 2.4);
  p.blob([-14, -5, -20, 3, 0, 1, 20, 3, 14, -5], CLOTH, LINE, 2.2);
  p.sketch([-26, -32, 0, -23, 26, -32], FOLD, 2.4);
  p.sketch([-20, -18, 0, -11, 20, -18], FOLD, 2.4);
  p.sketch([-9, -93, 0, -91, 9, -93], '#b9a7e4', 4);
  p.sketch([-13, -5, 0, -3, 13, -5], '#b9a7e4', 4);
  p.resize(0, -64, 0.48, () => drawFace(p, { eyes: 'teary', mouth: 'wave', brows: 'worried', nose: false }, 0.3, t));
  p.oval(-16, -82, 4, 2.4, WHITE);
}
