import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { mix } from '../brush';
import { CALM, type Expression } from '../characters/face';
import { CREAM, LINE } from '../palette';
import type { CelPen } from '../pen';
import { drawBust, drawLayer, SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const ASKING: Expression = { ...CALM, turn: -0.45, lookX: -0.8, brow: 0.6, smile: 0.1, blush: 0.2, lid: 0.95 };
const PLEASED: Expression = { ...ASKING, lid: 0, smile: 0.9, open: 0.4, wide: 1, blush: 0.7 };

/** Kelas Pak Rumus: a sum on the blackboard, a long wait, the answer. */
export const rumus: Show = {
  layers: [
    {
      width: SCREEN_WIDTH,
      paint(b) {
        const { ctx } = b;
        b.area(
          (c) => c.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT),
          '#9c7b52',
          [0, 0, SCREEN_WIDTH, SCREEN_HEIGHT],
          ['#b08f62', '#876743', '#c2a274'],
          {
            count: 80,
            length: 60,
            width: 7,
            angle: 1.57,
            sway: 0.1,
            alpha: 0.4,
          },
        );
        b.area((c) => c.rect(0, 122, SCREEN_WIDTH, 28), '#5d4030', [0, 122, SCREEN_WIDTH, 28], ['#6f4d38', '#4a3227'], {
          count: 20,
          length: 70,
          width: 4,
          alpha: 0.6,
        });
        b.area((c) => c.rect(8, 10, 134, 94), '#6b4630', [8, 10, 134, 94], ['#7d5438', '#553726'], {
          count: 30,
          length: 50,
          width: 3,
          alpha: 0.5,
        });
        b.area((c) => c.rect(14, 16, 122, 82), '#2d5147', [14, 16, 122, 82], ['#38604f', '#24443e', '#447062'], {
          count: 60,
          length: 46,
          width: 9,
          angle: -0.3,
          sway: 0.8,
          alpha: 0.35,
        });
        ctx.fillStyle = '#8a5f40';
        ctx.fillRect(12, 98, 126, 5);
        ctx.fillStyle = CREAM;
        ctx.fillRect(28, 96, 12, 3);
        ctx.fillRect(46, 96.6, 8, 2.4);
        // Books and a globe on the shelf behind him.
        ctx.fillStyle = '#5d4030';
        ctx.fillRect(150, 44, 62, 4);
        for (let i = 0; i < 8; i++) {
          const h = b.between(16, 26);
          ctx.fillStyle = b.pick(['#5b7088', '#7f8a5c', '#a7794c', '#8a6a5c', '#c2a274']);
          ctx.fillRect(152 + i * 4.6, 44 - h, 4, h);
        }
        b.dab(200, 33, 9, 9, '#5f8f9a');
        b.dab(198, 31, 4, 3, '#8fae62');
        // Morning light through a window we cannot see.
        ctx.save();
        ctx.globalCompositeOperation = 'soft-light';
        ctx.fillStyle = 'rgba(255,226,160,.6)';
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.lineTo(70, -10);
        ctx.lineTo(170, 150);
        ctx.lineTo(60, 150);
        ctx.fill();
        ctx.restore();
        b.glow(10, 0, 130, '#ffe3a8', 0.35);
      },
    },
  ],
  draw(p, [room], time) {
    const t = onTwos(time);
    const beat = Math.floor(time / 1.8) % 6;
    const answered = beat % 2 === 1;
    drawLayer(p, room);
    const chalk = 'rgba(244,240,222,.86)';
    p.text(TV_TEXT.rumus[Math.floor(beat / 2)][beat % 2], 74, 48, 20, answered ? '#ffd98a' : chalk, { maxWidth: 112 });
    p.poly([26, 88, 58, 88, 26, 62], null, chalk, 1.7);
    p.oval(92, 76, 12, 12, null, chalk, 1.6);
    p.line([92, 76, 104, 76], chalk, 1.3);
    const wag = Math.sin(t * 3) * 5;
    p.line([139, 112, 112, 62 + wag], LINE, 4.6);
    p.line([139, 112, 112, 62 + wag], '#c79a5c', 2.4);
    drawBust(p, 170, 82 + Math.sin(t * 2.4) * 1.2, t, {
      face: { r: 21, cheeks: 0.35, skin: '#dda77c', shade: '#b57c58', eyes: 0.8, brows: '#8d8890', line: 0.95 },
      expression: answered ? PLEASED : { ...ASKING, lid: t % 3.1 < 0.12 ? 0 : 0.95 },
      cloth: '#7d8a5a',
      clothShade: '#566349',
      tilt: answered ? 0.06 : -0.04,
      front: () => drawTeacher(p),
      clothes: () => {
        for (let i = 0; i < 9; i++) {
          const x = -26 + (i % 5) * 13;
          p.star(x, 34 + Math.floor(i / 5) * 14 + (i % 2) * 5, 3.4, mix('#7d8a5a', '#f2d9a0', 0.6), null, 0, i, 4, 0.4);
        }
        p.line([0, 23, 0, 70], '#566349', 1.4);
      },
    });
    p.curve([148, 126, 136, 126, 139, 113], LINE, 10);
    p.curve([148, 126, 136, 126, 139, 113], '#7d8a5a', 7);
    p.oval(139, 111, 5, 5, '#dda77c', LINE, 1.4);
    for (let i = 0; i < 9; i++) {
      const drift = (time * 0.04 + i * 0.13) % 1;
      p.oval(
        20 + i * 15 + Math.sin(time * 0.6 + i) * 6,
        120 - drift * 96,
        0.9,
        0.9,
        `rgba(255,240,205,${0.7 * Math.sin(Math.PI * drift)})`,
      );
    }
  },
};

/** Black velvet cap, round glasses and a moustache that has seen many exams. */
function drawTeacher(p: CelPen): void {
  const r = 21;
  p.path(
    (c) => {
      c.moveTo(-r * 0.98, -r * 0.42);
      c.lineTo(-r * 0.86, -r * 1.24);
      c.quadraticCurveTo(0, -r * 1.42, r * 0.86, -r * 1.24);
      c.lineTo(r * 0.98, -r * 0.42);
      c.quadraticCurveTo(0, -r * 0.7, -r * 0.98, -r * 0.42);
      c.closePath();
    },
    '#2e2a3c',
    LINE,
    1.6,
  );
  p.curve([-r * 0.4, -r * 1.18, r * 0.3, -r * 1.28, r * 0.7, -r * 1.12], '#575170', 1.8);
  for (const side of [-1, 1]) {
    p.path((c) => c.ellipse(side * r * 0.96, -r * 0.16, r * 0.12, r * 0.26, 0, 0, TAU), '#a09aa0', LINE, 1);
    p.oval(side * 8.2 - 2, 4, 7.4, 7, 'rgba(230,244,240,.22)', '#5d4636', 1.5);
  }
  p.line([-3, 3.4, 0, 3.4], '#5d4636', 1.4);
  p.path(
    (c) => {
      c.moveTo(-2, 10.4);
      c.quadraticCurveTo(-9, 9, -12, 14);
      c.quadraticCurveTo(-6, 15.4, -2, 12.8);
      c.quadraticCurveTo(2, 15.4, 8, 14);
      c.quadraticCurveTo(5, 9, -2, 10.4);
      c.closePath();
    },
    '#8d8890',
    LINE,
    1,
  );
}
