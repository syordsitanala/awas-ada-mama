import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { CALM, type Expression } from '../characters/face';
import { drawBunBack, drawCombedFront, type HairLook } from '../characters/hair';
import { paintFoliage, paintPalm } from '../nature';
import { AMBER, LINE, PAPER } from '../palette';
import type { CelPen } from '../pen';
import { drawBust, drawLayer, drawSpeech, SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const TELLING: Expression = {
  ...CALM,
  lid: 0.62,
  brow: 0.5,
  frown: 0.15,
  smile: 0.7,
  open: 0.4,
  wide: 0.9,
  blush: 0.6,
};
const HEARING: Expression = { ...CALM, lid: 1.3, pupil: 0.8, brow: 1.1, open: 0.62, wide: 0.6, smile: 0, blush: 0.8 };
const BLACK: HairLook = { color: '#3d3340', shade: '#2a2232', light: '#665a6c' };
const BROWN: HairLook = { color: '#6a4534', shade: '#4a2e2a', light: '#96694c' };

/** Gosip Tetangga: two neighbours, one vegetable cart, no secrets. */
export const gosip: Show = {
  layers: [
    {
      width: SCREEN_WIDTH,
      paint(b) {
        const { ctx } = b;
        const fade = ctx.createLinearGradient(0, 0, 0, 110);
        fade.addColorStop(0, '#8fbfc4');
        fade.addColorStop(1, '#f0e2b4');
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        b.scumble([0, 0, SCREEN_WIDTH, 70], ['#a9cfc9', '#cfe0c4', '#7fb2bc'], {
          count: 40,
          length: 60,
          width: 7,
          sway: 0.1,
          alpha: 0.35,
        });
        b.glow(24, 20, 70, '#ffe9b0', 0.6);
        paintPalm(b, 188, 104, 88, -14, ['#3f6248', '#5d8456', '#9ab96c']);
        // Neighbour's house with laundry.
        b.area(
          (c) => {
            c.moveTo(48, 58);
            c.lineTo(106, 24);
            c.lineTo(166, 58);
            c.closePath();
          },
          '#a5643f',
          [48, 24, 118, 36],
          ['#bf7d50', '#86502f', '#cf9464'],
          { count: 40, length: 24, width: 3, sway: 0.2, alpha: 0.6 },
        );
        b.area((c) => c.rect(58, 56, 98, 50), '#d9c394', [58, 56, 98, 50], ['#e8d6aa', '#bfa678'], {
          count: 30,
          length: 40,
          width: 6,
          angle: 1.57,
          alpha: 0.4,
        });
        b.area((c) => c.rect(98, 68, 18, 38), '#5f8f8a', [98, 68, 18, 38], ['#7fa9a0', '#46706e'], {
          count: 10,
          length: 26,
          width: 4,
          angle: 1.57,
          alpha: 0.6,
        });
        for (let i = 0; i < 6; i++)
          paintFoliage(b, 6 + i * 42, 100, 24, 15, ['#3f6248', '#5d8456', '#8fae62', '#b9cd84'], 5);
        // Bamboo fence.
        for (let i = 0; i < 15; i++) {
          const x = i * 14.6 - 2;
          b.area(
            (c) => c.roundRect(x, 88 + (i % 3) * 2, 9.5, 66, 4),
            '#b8a266',
            [x, 88, 9.5, 66],
            ['#d3bf82', '#93804c', '#c4b076'],
            { count: 9, length: 34, width: 2.4, angle: 1.57, alpha: 0.6 },
          );
          ctx.fillStyle = 'rgba(90,72,40,.55)';
          ctx.fillRect(x + 0.6, 112, 8.4, 1.4);
          ctx.fillRect(x + 0.6, 136, 8.4, 1.4);
        }
        b.area((c) => c.rect(0, 100, SCREEN_WIDTH, 5), '#9a8650', [0, 100, SCREEN_WIDTH, 5], ['#b8a266', '#7d6c40'], {
          count: 14,
          length: 60,
          width: 2,
          alpha: 0.6,
        });
      },
    },
  ],
  draw(p, [street], time) {
    const t = onTwos(time);
    const turn = Math.floor(time / 1.7) % 4;
    const leftTalks = turn % 2 === 0;
    drawLayer(p, street);
    const chatter = Math.abs(Math.sin(t * 9)) * 0.5;
    const speaking = { ...TELLING, open: 0.2 + chatter };
    drawBust(p, 44, 82, t, {
      face: { r: 23, cheeks: 0.7, lashes: true, brows: BROWN.color, eyes: 1.05 },
      expression: { ...(leftTalks ? speaking : HEARING), turn: 0.8, lookX: 1 },
      cloth: '#b9896a',
      clothShade: '#8f6350',
      tilt: leftTalks ? 0.13 : -0.05,
      back: () => drawBunBack(p, 23, BROWN, { sway: 0, bristle: leftTalks ? 0 : 0.12, turn: 0 }, 0.9, '#5f8f8a'),
      front: () => {
        drawCombedFront(p, 23, BROWN, { sway: 0, bristle: 0, turn: 0.4 }, 0.9);
        drawRollers(p, 23);
      },
      clothes: () => drawDots(p, '#efd9ae'),
    });
    drawBust(p, 168, 82, t, {
      face: { r: 23, cheeks: 0.7, lashes: true, brows: BLACK.color, eyes: 1.05 },
      expression: { ...(leftTalks ? HEARING : speaking), turn: -0.8, lookX: -1 },
      cloth: '#5f8f8a',
      clothShade: '#416a6c',
      tilt: leftTalks ? 0.05 : -0.13,
      back: () => drawBunBack(p, 23, BLACK, { sway: 0, bristle: leftTalks ? 0.12 : 0, turn: 0 }, 0.9),
      front: () => drawCombedFront(p, 23, BLACK, { sway: 0, bristle: 0, turn: -0.4 }, 0.9),
      clothes: () => drawDots(p, '#cfe0c4'),
    });
    drawCart(p);
    drawSpeech(p, TV_TEXT.gosip.lines[turn], 106, 22, 13.5, leftTalks ? 66 : 146, 52);
  },
};

function drawRollers(p: CelPen, r: number): void {
  for (const [x, y, turn] of [
    [-0.5, -0.86, -0.5],
    [0.06, -1.04, 0],
    [0.6, -0.84, 0.5],
  ]) {
    p.at(
      x * r,
      y * r,
      () => {
        p.box(-5.4, -3.6, 10.8, 7.2, 3, '#d3a5a2', LINE, 1.2);
        p.line([-1.8, -2.4, -1.8, 2.4], '#a8707c', 1);
        p.line([1.8, -2.4, 1.8, 2.4], '#a8707c', 1);
      },
      turn,
    );
  }
}

function drawDots(p: CelPen, color: string): void {
  for (let i = 0; i < 10; i++)
    p.oval(-26 + (i % 5) * 13 + (i > 4 ? 6 : 0), 40 + Math.floor(i / 5) * 13, 1.9, 1.9, color);
}

function drawCart(p: CelPen): void {
  const leaf = (x: number, y: number, r: number, color: string, shade: string) =>
    p.cel(
      (c) => c.ellipse(x, y, r, r * 0.86, 0, 0, TAU),
      color,
      shade,
      (c) => c.ellipse(x - r * 0.2, y + r * 0.6, r, r * 0.6, 0, 0, TAU),
      1.4,
    );
  leaf(82, 108, 9, '#8fae62', '#5d8456');
  leaf(98, 107, 7, '#c9763f', '#9a522f');
  leaf(131, 108, 9, '#a9bf6c', '#6f8f4c');
  for (let i = 0; i < 3; i++) {
    p.poly([108 + i * 5, 112, 111 + i * 5, 92 - (i % 2) * 4, 115 + i * 5, 112], '#d98f4a', LINE, 1.3);
    p.curve([111 + i * 5, 93, 109 + i * 5, 86, 106 + i * 6, 84], '#5d8456', 2);
  }
  p.cel(
    (c) => c.roundRect(68, 112, 76, 24, 4),
    '#8a5f40',
    '#5d3c2a',
    (c) => c.rect(66, 126, 80, 12),
    1.8,
  );
  p.rect(70, 114, 72, 1.6, 'rgba(255,230,180,.45)');
  p.text(TV_TEXT.gosip.cart, 106, 129.5, 13.5, PAPER, { face: 'display', stroke: '#4b3226', strokeWidth: 3 });
  for (const x of [84, 128]) {
    p.oval(x, 141, 9, 9, '#5d4030', LINE, 1.6);
    p.oval(x, 141, 3, 3, AMBER, LINE, 1);
  }
}
