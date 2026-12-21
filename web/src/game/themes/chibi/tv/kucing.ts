import { TV_TEXT } from '../../../content/tv';
import { mod, TAU } from '../../../render/math';
import { drawEye, drawMouth, type EyeLook } from '../characters/face';
import { drawKapten } from '../characters/kapten';
import { INK, WHITE } from '../palette';
import type { ChibiPen } from '../pen';
import { drawCloud, fillScreen, type TvScene } from './scene';

/** Kapten Kucing against the homework monster. During Adegan Seru he lands the punch. */
export const drawKucing: TvScene = (p, t, hot) => {
  fillScreen(p, hot ? '#ffd23f' : '#86d4ff');
  drawRays(p, t, hot);
  if (!hot) {
    drawCloud(p, mod(0 - t * 16, 280) - 34, 30, 15);
    drawCloud(p, mod(92 - t * 23, 280) - 34, 122, 19);
    drawCloud(p, mod(184 - t * 30, 280) - 34, 60, 12);
  }

  const monsterX = 176 + (hot ? Math.sin(t * 34) * 2 : 0);
  const monsterY = 92 + (hot ? 0 : Math.sin(t * 2.6) * 5);
  p.at(monsterX, monsterY, () => drawHomeworkMonster(p, t, hot));

  const kapten = () => drawKapten(p, t, hot);
  if (hot) p.at(82 + Math.abs(Math.sin(t * 11)) * 24, 78, kapten, 0.12, 1.1);
  else p.at(82 + Math.sin(t * 1.6) * 18, 66 + Math.sin(t * 3.2) * 7, kapten, Math.sin(t * 1.6) * 0.12);

  if (hot) {
    for (let i = 0; i < 5; i++) {
      const angle = (i * TAU) / 5 + t * 3;
      const size = 7 + 2 * Math.sin(t * 9 + i);
      p.star(152 + Math.cos(angle) * 30, 72 + Math.sin(angle) * 26, size, WHITE, INK, 1.6, t * 2);
    }
    p.shout(TV_TEXT.kucing.meow, 106, 29 + Math.sin(t * 24) * 1.5, 21, WHITE, 7, 190);
  }
};

function drawRays(p: ChibiPen, t: number, hot: boolean): void {
  const step = TAU / 10;
  p.at(
    100,
    80,
    () => {
      for (let i = 1; i <= 10; i++) {
        p.at(0, 0, () => p.poly([0, 0, 200, -30, 200, 30], hot ? '#ff8a4a' : '#b9e8ff'), i * step);
      }
    },
    t * (hot ? 1.5 : 0.3),
  );
}

function drawHomeworkMonster(p: ChibiPen, t: number, hit: boolean): void {
  const skin = '#8a6ee0';
  const eyes: EyeLook = { eye: hit ? 'squeeze' : 'angry', iris: '#c23a5c', irisLight: '#ffc2a0', skin, lookX: -0.8 };
  p.at(
    0,
    0,
    () => {
      p.line([-10, 22, -13, 36], INK, 4);
      p.line([10, 22, 13, 36], INK, 4);
      p.box(-18, -26, 42, 50, 5, WHITE, INK, 2.4);
      p.box(-22, -28, 40, 54, 6, skin, INK, 2.6);
      p.text(TV_TEXT.kucing.villain, -2, -12, 15, WHITE, { stroke: INK, strokeWidth: 3.4 });
      drawEye(p, -11, 1, 7.5, -1, eyes);
      drawEye(p, 7, 1, 7.5, 1, eyes);
      drawMouth(p, -2, 15, 6, hit ? 'scream' : 'frown', 1.8);
    },
    hit ? Math.sin(t * 30) * 0.12 : 0,
  );
}
