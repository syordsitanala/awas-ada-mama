import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { mix } from '../brush';
import { CALM, type Expression } from '../characters/face';
import { paintFoliage } from '../nature';
import { AMBER, CREAM, LINE, PAPER, TEAL } from '../palette';
import type { CelPen } from '../pen';
import { drawBust, drawLayer, drawScrolling, SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const HILLS = 360;
const BRAVE: Expression = { ...CALM, turn: 0.7, lookX: 1, frown: 0.8, brow: -0.1, open: 0.5, wide: 1.1, smile: 0.8 };
const STRING = 'rgba(255,250,232,.8)';

/** Pendekar Naga: the hero rides a dragon made of cloth, and nobody hid the strings. */
export const naga: Show = {
  layers: [
    {
      width: SCREEN_WIDTH,
      paint(b) {
        const fade = b.ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
        fade.addColorStop(0, '#d8a765');
        fade.addColorStop(0.5, '#efd6a0');
        fade.addColorStop(1, '#b9c2a0');
        b.ctx.fillStyle = fade;
        b.ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        b.scumble([0, 0, SCREEN_WIDTH, 100], ['#e6bd7c', '#f6e2b4', '#cf9a5c'], {
          count: 60,
          length: 70,
          width: 7,
          sway: 0.1,
          alpha: 0.3,
        });
        b.dab(160, 40, 17, 17, '#fbecc4');
        b.glow(160, 40, 70, '#fff0c4', 0.5);
      },
    },
    {
      width: HILLS,
      paint(b) {
        // Tall limestone hills that stand in the mist.
        const hill = (x: number, w: number, top: number, base: string) => {
          const shape = (c: CanvasRenderingContext2D) => {
            c.moveTo(x - w / 2, 156);
            c.bezierCurveTo(x - w * 0.46, top + 26, x - w * 0.3, top, x, top);
            c.bezierCurveTo(x + w * 0.34, top + 2, x + w * 0.44, top + 34, x + w / 2, 156);
            c.closePath();
          };
          b.area(
            shape,
            base,
            [x - w / 2, top, w, 156 - top],
            [mix(base, '#f2dcae', 0.25), mix(base, '#2f4a52', 0.25), mix(base, '#7fa35a', 0.25)],
            {
              count: Math.round(w * 0.9),
              length: 26,
              width: 4,
              angle: 1.5,
              sway: 0.5,
              alpha: 0.5,
            },
          );
          paintFoliage(b, x, top + 7, w * 0.2, 7, [mix(base, '#2d4f44', 0.5), '#6d8a58', '#9aae6c'], 3);
        };
        hill(60, 70, 74, '#8fa69a');
        hill(200, 90, 62, '#8aa197');
        hill(300, 60, 84, '#8fa69a');
        hill(120, 62, 96, '#64857c');
        hill(252, 70, 90, '#5d7f78');
        for (let i = 0; i < 26; i++) {
          b.dab(b.between(24, HILLS - 24), b.between(126, 150), b.between(14, 24), b.between(4, 8), '#efe2bd', 0.5);
        }
      },
    },
  ],
  draw(p, [sky, hills], time) {
    const t = onTwos(time);
    drawLayer(p, sky);
    drawScrolling(p, hills, HILLS, time * 20);
    const headY = 74 + Math.sin(t * 2.8) * 9;
    const bodyY = (i: number) => headY + 14 + Math.sin(t * 3.4 - i * 0.66) * 12;
    const bodyX = (i: number) => 146 - i * 15.5;
    p.line([bodyX(6), 0, bodyX(6), bodyY(6) - 10], STRING, 1.2);
    p.line([bodyX(2), 0, bodyX(2), bodyY(2) - 10], STRING, 1.2);
    p.line([170, 0, 168, headY - 18], STRING, 1.2);

    for (let i = 8; i >= 0; i--) {
      const x = bodyX(i);
      const y = bodyY(i);
      const size = 14.5 - i * 1.05;
      p.cel(
        (c) => c.ellipse(x, y, size * 1.05, size, 0, 0, TAU),
        i % 2 ? '#c9853f' : '#4f8f7c',
        i % 2 ? '#97592f' : '#33695f',
        (c) => c.ellipse(x - 2, y + size * 0.7, size * 1.2, size * 0.7, 0, 0, TAU),
        1.6,
      );
      p.poly([x - 4, y - size + 1, x + 1, y - size - 7, x + 5, y - size + 1], AMBER, LINE, 1.1);
      p.arc(x, y, size * 0.6, 0.4, 1.7, CREAM, 1.3);
    }
    const seat = bodyY(4);
    p.at(bodyX(4) + 2, seat - 32, () => drawHero(p, t));
    p.at(168, headY, () => drawDragonHead(p, t), Math.sin(t * 2.8 + 0.6) * 0.08);
    if (time % 2.4 < 1.3)
      p.text(TV_TEXT.naga, 54, 30, 19, PAPER, { face: 'display', stroke: '#6b3a2a', strokeWidth: 4.6 });
  },
};

function drawHero(p: CelPen, t: number): void {
  p.line([12, 20, 34, -12 + Math.sin(t * 5) * 3], LINE, 4.4);
  p.line([12, 20, 34, -12 + Math.sin(t * 5) * 3], '#dfe5dc', 2);
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.rect(-40, -60, 90, 84);
  p.ctx.clip();
  drawBust(p, 0, 0, t, {
    face: { r: 13, cheeks: 0.6, line: 0.8 },
    expression: BRAVE,
    cloth: TEAL,
    clothShade: '#1f4348',
    back: () => {
      const wave = Math.sin(t * 8) * 3;
      p.path(
        (c) => {
          c.moveTo(-8, -6);
          c.quadraticCurveTo(-22, -10 + wave, -30, -2 - wave);
          c.quadraticCurveTo(-20, 0 + wave, -10, 3);
          c.closePath();
        },
        AMBER,
        LINE,
        1.2,
      );
    },
    front: () => {
      p.path(
        (c) => {
          c.moveTo(-13.6, 1);
          c.bezierCurveTo(-16, -19, 16, -19, 13.6, 1);
          c.quadraticCurveTo(8, -8, 3, -3);
          c.quadraticCurveTo(-2, -9, -7, -2);
          c.quadraticCurveTo(-10, -5, -13.6, 1);
          c.closePath();
        },
        '#3d2f38',
        LINE,
        1.3,
      );
      p.path(
        (c) => {
          c.moveTo(-13.4, -5);
          c.quadraticCurveTo(0, -11, 13.4, -5);
          c.lineTo(13.4, -9);
          c.quadraticCurveTo(0, -15, -13.4, -9);
          c.closePath();
        },
        AMBER,
        LINE,
        1.1,
      );
    },
  });
  p.ctx.restore();
  p.oval(12, 20, 3.8, 3.8, '#f1c69d', LINE, 1.2);
}

/** A parade mask with cloth ears, wooden teeth and a beard of raffia. */
function drawDragonHead(p: CelPen, t: number): void {
  const chew = Math.abs(Math.sin(t * 4)) * 4;
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(t * 6 + i) * 2;
    p.curve([-10 + i * 5, 12, -12 + i * 5 + sway, 22, -15 + i * 5 + sway * 2, 28 + (i % 2) * 4], '#d9b877', 2.4);
  }
  p.poly([-10, -12, -19, -31, -2, -18], CREAM, LINE, 1.4);
  p.poly([6, -14, 8, -34, 15, -12], CREAM, LINE, 1.4);
  p.cel(
    (c) => {
      c.moveTo(4, 8 + chew);
      c.quadraticCurveTo(24, 10 + chew, 32, 6 + chew);
      c.quadraticCurveTo(28, 18 + chew, 6, 17 + chew);
      c.closePath();
    },
    '#c9853f',
    '#97592f',
    (c) => c.rect(0, 13 + chew, 40, 10),
    1.5,
  );
  p.cel(
    (c) => {
      c.moveTo(-20, 0);
      c.bezierCurveTo(-20, -20, 10, -22, 16, -8);
      c.quadraticCurveTo(36, -8, 35, 3);
      c.quadraticCurveTo(30, 11, 6, 9);
      c.quadraticCurveTo(-14, 20, -20, 0);
      c.closePath();
    },
    '#4f8f7c',
    '#33695f',
    (c) => c.ellipse(-4, 12, 28, 10, 0, 0, TAU),
    1.8,
  );
  for (let i = 0; i < 5; i++) p.poly([10 + i * 4.6, 8, 14 + i * 4.6, 7.6, 12 + i * 4.6, 13], PAPER, LINE, 0.8);
  p.oval(29, -2, 1.8, 1.4, '#35211c');
  p.oval(-1, -7, 7.4, 7.4, PAPER, LINE, 1.5);
  p.oval(10, -8, 6, 6.4, PAPER, LINE, 1.5);
  p.oval(1.5, -6.4, 2.6, 3, '#35211c');
  p.oval(12, -7.4, 2.2, 2.8, '#35211c');
  p.curve([-10, -14, -2, -20, 5, -14], AMBER, 2.6);
  p.at(
    -18,
    -4,
    () =>
      p.cel(
        (c) => c.ellipse(-4, 0, 9, 5, 0, 0, TAU),
        '#c9853f',
        '#97592f',
        (c) => c.rect(-14, 0, 20, 8),
        1.4,
      ),
    -0.5 + Math.sin(t * 5) * 0.15,
  );
}
