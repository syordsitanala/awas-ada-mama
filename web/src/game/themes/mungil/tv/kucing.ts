import { TV_TEXT } from '../../../content/tv';
import { mod, TAU } from '../../../render/math';
import { drawFace } from '../characters/face';
import { drawKapten } from '../characters/kapten';
import { BUTTER, LINE, PAPER, ROSE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawCloud, fillScreen, type TvScene } from './scene';

/** Kapten Kucing against the homework monster. During Adegan Seru he lands the punch. */
export const drawKucing: TvScene = (p, t, hot) => {
  if (hot) fillScreen(p, '#ffd98a', '#ffb39a');
  else fillScreen(p, '#a5d8f6', '#e2f3fb');
  drawRays(p, t, hot);
  if (!hot) {
    drawCloud(p, mod(20 - t * 16, 290) - 38, 26, 15);
    drawCloud(p, mod(110 - t * 24, 290) - 38, 126, 18);
    drawCloud(p, mod(210 - t * 30, 290) - 38, 62, 11);
  }
  if (hot) {
    for (let i = 0; i < 6; i++) {
      const angle = (i * TAU) / 6 + t * 3;
      const size = 9 + Math.sin(t * 9 + i) * 2;
      p.star(136 + Math.cos(angle) * 46, 84 + Math.sin(angle) * 40, size, WHITE, LINE, 1.5, t * 2);
    }
  }
  const [x, y] = [172 + (hot ? Math.sin(t * 34) * 2.4 : 0), 84 + (hot ? 0 : Math.sin(t * 2.6) * 5)];
  p.resize(x, y, 0.5, () => drawMonster(p, t, hot), hot ? 0.2 + Math.sin(t * 30) * 0.1 : 0);
  if (hot) p.resize(74 + Math.abs(Math.sin(t * 11)) * 22, 74, 0.52, () => drawKapten(p, t, true), 0.1);
  else p.resize(80 + Math.sin(t * 1.6) * 16, 58 + Math.sin(t * 3.2) * 6, 0.48, () => drawKapten(p, t, false), -0.06);
  if (!hot) return;
  p.shout(TV_TEXT.kucing.meow, 106, 31 + Math.sin(t * 24) * 1.5, 25, ROSE, 190);
};

/** Crayon lines that point at the hero. */
function drawRays(p: SketchPen, t: number, hot: boolean): void {
  const color = hot ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.4)';
  for (let i = 0; i < 16; i++) {
    const angle = (i * TAU) / 16 + t * (hot ? 1.2 : 0.15);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const from = hot ? 48 : 74;
    p.line([100 + cos * from, 78 + sin * from, 100 + cos * 170, 78 + sin * 170], color, hot ? 7 : 5);
  }
}

/** A pile of exercises that grew legs. */
function drawMonster(p: SketchPen, t: number, hit: boolean): void {
  const step = Math.sin(t * 8) * 5;
  p.tube([-20, 48, -22, 62, -28, 70 + step], 9, '#a893e0');
  p.tube([20, 48, 22, 62, 28, 70 - step], 9, '#a893e0');
  p.tile(-44, -48, 96, 100, 9, PAPER, LINE, 2.6);
  p.tile(-52, -54, 96, 106, 10, '#b9a5ea', LINE, 2.7);
  p.sketch([-42, -52, -43, 0, -42, 50], '#8f79cf', 3);
  p.tile(-24, -46, 48, 26, 6, PAPER, LINE, 2);
  p.text(TV_TEXT.kucing.villain, 0, -26, 23, '#c93f58');
  drawFace(p, hit ? { eyes: 'squeeze', mouth: 'scream' } : { eyes: 'rage', mouth: 'wave' }, -0.4, t);
  p.tube([-50, 10, -70, hit ? -22 : 22, -80, hit ? -40 : 10 + step], 9, '#a893e0');
  p.oval(-81, hit ? -42 : 8 + step, 7, 7, BUTTER, LINE, 2);
}
