import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { CALM, type Expression } from '../characters/face';
import { paintFoliage } from '../nature';
import { AMBER, CREAM, LINE, PAPER } from '../palette';
import type { CelPen } from '../pen';
import { drawBust, drawLayer, SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const R = 31;
const WEEPING: Expression = {
  ...CALM,
  turn: -0.25,
  lookX: -0.4,
  lookY: 0.2,
  brow: 0.7,
  frown: -1,
  smile: -0.9,
  tears: 1,
  blush: 0.8,
};
const SHOCKED: Expression = { ...WEEPING, lookX: 0, lookY: 0, lid: 1.3, pupil: 0.72, open: 0.5, wide: 0.8, brow: 1.1 };
/** Zoom cuts of one shot, as parts of the loop. */
const CUTS = [0.46, 0.58, 0.7];
const ZOOMS = [1, 1.24, 1.55, 1.95];

/** Menantu Tertukar: a rainy window, a secret, and three zooms with a musical sting. */
export const menantu: Show = {
  layers: [
    {
      width: SCREEN_WIDTH,
      paint(b) {
        const { ctx } = b;
        b.area(
          (c) => c.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT),
          '#6d4c5c',
          [0, 0, SCREEN_WIDTH, SCREEN_HEIGHT],
          ['#7d5868', '#5a3d50', '#8a6470'],
          {
            count: 70,
            length: 60,
            width: 9,
            angle: 1.57,
            sway: 0.2,
            alpha: 0.4,
          },
        );
        b.area((c) => c.rect(24, 6, 92, 104), '#33506c', [24, 6, 92, 104], ['#46688a', '#28405c', '#587c9c'], {
          count: 60,
          length: 34,
          width: 7,
          angle: 1.3,
          sway: 0.4,
          alpha: 0.4,
        });
        paintFoliage(b, 50, 100, 40, 26, ['#1f3a44', '#2f5550', '#4d7a62'], 5);
        b.glow(96, 30, 40, '#ffca70', 0.4);
        ctx.fillStyle = '#d9c49a';
        ctx.fillRect(66, 6, 5, 104);
        ctx.fillRect(24, 54, 92, 4);
        b.area((c) => c.rect(20, 108, 100, 7), '#c9b184', [20, 108, 100, 7], ['#e0cb9e', '#a88f66'], {
          count: 8,
          length: 40,
          width: 2,
          alpha: 0.6,
        });
        for (const [x, w] of [
          [8, 26],
          [108, 24],
        ]) {
          b.area((c) => c.rect(x, 0, w, 122), '#a8707c', [x, 0, w, 122], ['#c08a90', '#875565', '#d3a5a2'], {
            count: 26,
            length: 80,
            width: 4,
            angle: 1.57,
            sway: 0.05,
            alpha: 0.6,
          });
        }
        // Flowers in a vase and a warm table lamp.
        b.area((c) => c.roundRect(170, 88, 18, 36, 7), '#7fa39b', [170, 88, 18, 36], ['#9fbdb0', '#577a7c'], {
          count: 10,
          length: 20,
          width: 4,
          angle: 1.5,
          alpha: 0.6,
        });
        paintFoliage(b, 179, 76, 20, 18, ['#3d5a44', '#5d7a4c', '#d3a5a2', '#f0d5b8'], 5);
        b.glow(196, 40, 80, AMBER, 0.55);
      },
    },
  ],
  draw(p, [room], time) {
    const t = onTwos(time);
    const progress = (time % 4.2) / 4.2;
    const shot = CUTS.filter((cut) => progress >= cut).length;
    p.at(
      106,
      70,
      () => {
        p.ctx.translate(-106, -70);
        drawLayer(p, room);
        drawRain(p, time);
        drawBust(p, 118, 66 + Math.sin(t * 2.2) * 0.8, t, {
          face: { r: R, cheeks: 0.5, lashes: true, brows: '#4a2f33', eyes: 1.05 },
          expression: shot ? SHOCKED : WEEPING,
          cloth: '#c98a86',
          clothShade: '#9a626c',
          tilt: shot ? 0.02 : -0.08,
          back: () => drawLongHair(p, t),
          front: () => drawFringe(p),
          clothes: () => {
            p.curve([-R * 0.5, R * 1.1, 0, R * 1.9, R * 0.5, R * 1.1], AMBER, 1.8);
            p.oval(0, R * 1.52, 2.8, 3.4, AMBER, LINE, 1);
          },
        });
      },
      0,
      ZOOMS[shot],
    );
    if (CUTS.some((cut) => progress >= cut && progress < cut + 0.025))
      p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 'rgba(255,244,222,.6)');

    p.rect(0, 122, SCREEN_WIDTH, 28, 'rgba(30,20,34,.8)');
    const { thought, stings } = TV_TEXT.menantu;
    if (shot) p.text(stings[shot - 1], 106, 142, 17, '#ffd98a', { maxWidth: 196, face: 'display' });
    else p.text(thought, 106, 140, 12.5, PAPER, { maxWidth: 196 });
  },
};

function drawRain(p: CelPen, t: number): void {
  const { ctx } = p;
  ctx.save();
  ctx.beginPath();
  ctx.rect(34, 6, 74, 102);
  ctx.clip();
  ctx.strokeStyle = 'rgba(210,228,230,.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const fall = (t * 1.7 + i * 0.37) % 1;
    const x = 34 + ((i * 29) % 78);
    ctx.moveTo(x, fall * 130 - 20);
    ctx.lineTo(x - 2.4, fall * 130 - 6);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLongHair(p: CelPen, t: number): void {
  const sway = Math.sin(t * 1.4) * 1.6;
  p.cel(
    (c) => {
      c.moveTo(-R * 1.05, -R * 0.2);
      c.bezierCurveTo(-R * 1.2, -R * 1.5, R * 1.2, -R * 1.5, R * 1.05, -R * 0.2);
      c.quadraticCurveTo(R * 1.35, R * 0.9, R * 1.22 + sway, R * 2.3);
      c.quadraticCurveTo(R * 0.8, R * 2.5, R * 0.5, R * 2.2);
      c.lineTo(-R * 0.5, R * 2.2);
      c.quadraticCurveTo(-R * 0.8, R * 2.5, -R * 1.24 + sway, R * 2.3);
      c.quadraticCurveTo(-R * 1.35, R * 0.9, -R * 1.05, -R * 0.2);
      c.closePath();
    },
    '#5a3a3c',
    '#3f2832',
    (c) => c.rect(-R * 2, -R * 2, R * 1.2, R * 5),
  );
}

function drawFringe(p: CelPen): void {
  p.cel(
    (c) => {
      c.moveTo(-R * 1.04, R * 0.3);
      c.bezierCurveTo(-R * 1.22, -R * 1.46, R * 1.22, -R * 1.46, R * 1.04, R * 0.3);
      c.quadraticCurveTo(R * 0.92, -R * 0.2, R * 0.5, -R * 0.5);
      c.quadraticCurveTo(-R * 0.1, -R * 0.1, -R * 0.74, -R * 0.12);
      c.quadraticCurveTo(-R * 0.94, R * 0.02, -R * 1.04, R * 0.3);
      c.closePath();
    },
    '#5a3a3c',
    '#3f2832',
    (c) => c.rect(-R * 1.6, -R * 1.6, R * 0.86, R * 2.4),
  );
  p.curve([R * 0.1, -R * 1.02, R * 0.7, -R * 0.96, R * 0.86, -R * 0.36], '#8a5f56', 2.4);
  // Jasmine behind the ear.
  for (let i = 0; i < 5; i++) {
    const angle = (i * TAU) / 5;
    p.oval(R * 0.92 + Math.cos(angle) * 3.4, -R * 0.12 + Math.sin(angle) * 3.4, 2.8, 2.8, PAPER, LINE, 0.7);
  }
  p.oval(R * 0.92, -R * 0.12, 1.8, 1.8, CREAM);
}
