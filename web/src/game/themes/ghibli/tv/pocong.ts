import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import type { Shape } from '../brush';
import { CALM, drawFace, type Expression } from '../characters/face';
import { paintBananaLeaf, paintFoliage } from '../nature';
import { CREAM, LINE } from '../palette';
import type { CelPen } from '../pen';
import { drawLayer, drawSpeech, SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const CLOTH = '#e8e6da';
const CLOTH_SHADE = '#a9b0c4';
const LONELY: Expression = {
  ...CALM,
  turn: 0.35,
  lookX: 0.5,
  lookY: -0.1,
  brow: 0.6,
  frown: -0.9,
  smile: -0.7,
  tears: 0.7,
  blush: 0.6,
  pupil: 1.12,
};

/** Pocong Curhat: a ghost in a banana grove who only wants somebody to talk to. */
export const pocong: Show = {
  layers: [
    {
      width: SCREEN_WIDTH,
      paint(b) {
        const { ctx } = b;
        const fade = ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
        fade.addColorStop(0, '#1b2447');
        fade.addColorStop(0.6, '#35597a');
        fade.addColorStop(1, '#28454f');
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        b.scumble([0, 0, SCREEN_WIDTH, 100], ['#263c68', '#41688a', '#20305a'], {
          count: 60,
          length: 60,
          width: 8,
          sway: 0.2,
          alpha: 0.35,
        });
        b.glow(164, 44, 70, '#dfe6cf', 0.45);
        b.dab(164, 44, 18, 18, '#f3ecd0');
        b.dab(158, 40, 4, 3, '#d9d2b2', 0.8);
        b.dab(170, 50, 5, 3.4, '#d9d2b2', 0.8);
        b.stroke(150, 56, 60, 5, -0.05, '#41688a', 0.7, 2);
        for (const x of [16, 40, 190]) {
          b.area((c) => c.rect(x, 50, 11, 90), '#3d5a4c', [x, 50, 11, 90], ['#52705a', '#2a4440'], {
            count: 16,
            length: 40,
            width: 3,
            angle: 1.57,
            alpha: 0.6,
          });
        }
        const leaf = (x: number, y: number, length: number, angle: number) =>
          paintBananaLeaf(b, x, y, length, angle, length * 0.17, ['#24483f', '#35644c', '#6f9a62']);
        leaf(21, 56, 66, -0.5);
        leaf(21, 54, 58, -2.5);
        leaf(22, 56, 60, 0.3);
        leaf(45, 54, 62, -1.1);
        leaf(46, 56, 50, 0.5);
        leaf(196, 54, 62, -2.6);
        leaf(196, 54, 54, 2.7);
        leaf(196, 52, 50, -0.9);
        b.area(
          (c) => c.rect(0, 122, SCREEN_WIDTH, 30),
          '#25403c',
          [0, 122, SCREEN_WIDTH, 30],
          ['#35584a', '#1b312f', '#4b7050'],
          { count: 40, length: 40, width: 4, sway: 0.3, alpha: 0.5 },
        );
        paintFoliage(b, 8, 146, 34, 16, ['#1a3230', '#2f5344', '#58804f'], 5);
        paintFoliage(b, 204, 146, 34, 16, ['#1a3230', '#2f5344', '#58804f'], 5, -1);
        // Bamboo bench.
        for (const x of [44, 106])
          b.area((c) => c.rect(x, 122, 6, 24), '#8a7a4c', [x, 122, 6, 24], ['#a8955e', '#66593a'], {
            count: 6,
            length: 16,
            width: 2,
            angle: 1.57,
            alpha: 0.7,
          });
        for (let i = 0; i < 3; i++) {
          b.area(
            (c) => c.rect(34, 116 + i * 3.4, 88, 3.2),
            '#a8955e',
            [34, 116 + i * 3.4, 88, 3.2],
            ['#c4b076', '#7d6d44'],
            { count: 8, length: 40, width: 1.6, alpha: 0.6 },
          );
        }
      },
    },
  ],
  draw(p, [grove], time) {
    const t = onTwos(time);
    drawLayer(p, grove);
    const sigh = Math.sin(t * 1.5);
    p.at(72, 121, () => drawGhost(p, t), Math.sin(t * 1.1) * 0.04, 1 - sigh * 0.012, 1 + sigh * 0.02);
    // An oil lamp keeps him company.
    p.box(100, 104, 11, 12, 3, '#6b4630', LINE, 1.2);
    p.path(
      (c) => {
        c.moveTo(101.5, 104);
        c.quadraticCurveTo(98, 96, 103, 90);
        c.lineTo(108, 90);
        c.quadraticCurveTo(113, 96, 109.5, 104);
        c.closePath();
      },
      'rgba(255,226,150,.55)',
      LINE,
      1.1,
    );
    const flicker = Math.sin(time * 13) * 0.6;
    p.path((c) => c.ellipse(105.5, 98.6, 1.8, 3.8 + flicker, 0, 0, TAU), '#fff3cf');
    for (let i = 0; i < 9; i++) {
      const x = 20 + ((i * 53) % 178) + Math.sin(time * 0.7 + i * 2) * 9;
      const y = 74 + ((i * 31) % 62) + Math.cos(time * 0.9 + i) * 7;
      const shine = Math.max(0, Math.sin(time * 1.6 + i * 1.7));
      p.oval(x, y, 3.6, 3.6, `rgba(222,238,150,${0.2 * shine})`);
      p.oval(x, y, 1.1, 1.1, `rgba(244,250,190,${shine})`);
    }
    drawSpeech(p, TV_TEXT.pocong[Math.floor(time / 2.4) % 3], 138, 86, 11.5, 97, 78);
  },
};

function drawGhost(p: CelPen, t: number): void {
  const body: Shape = (c) => {
    c.moveTo(-13, 0);
    c.bezierCurveTo(-33, -10, -31, -48, -25, -64);
    c.bezierCurveTo(-20, -82, -9, -84, -6, -90);
    c.lineTo(6, -90);
    c.bezierCurveTo(9, -84, 20, -82, 25, -64);
    c.bezierCurveTo(31, -48, 33, -10, 13, 0);
    c.closePath();
  };
  const wag = Math.sin(t * 1.1 + 1) * 1.5;
  p.cel(
    (c) => {
      c.moveTo(-5, -88);
      c.lineTo(-14 + wag, -103);
      c.quadraticCurveTo(0 + wag, -98, 13 + wag, -104);
      c.lineTo(5, -88);
      c.closePath();
    },
    CLOTH,
    CLOTH_SHADE,
    (c) => c.rect(-20, -110, 16, 30),
    1.6,
  );
  // Bare feet would spoil it: the knot dangles over the edge of the bench.
  p.cel(
    (c) => {
      c.moveTo(-9, -4);
      c.lineTo(-15, 14);
      c.quadraticCurveTo(0, 9, 14, 15);
      c.lineTo(9, -4);
      c.closePath();
    },
    CLOTH,
    CLOTH_SHADE,
    (c) => c.rect(-20, -6, 16, 30),
    1.6,
  );
  p.cel(
    body,
    CLOTH,
    CLOTH_SHADE,
    (c) => {
      c.moveTo(-50, -100);
      c.lineTo(-8, -100);
      c.quadraticCurveTo(-24, -44, -8, 4);
      c.lineTo(-50, 4);
      c.closePath();
    },
    1.9,
  );
  p.curve([-24, -36, 2, -26, 27, -37], 'rgba(75,60,80,.5)', 1.5);
  p.curve([-22, -20, 4, -11, 24, -22], 'rgba(75,60,80,.5)', 1.5);
  p.line([-7, -89, 7, -89], '#8a7a5c', 3.4);
  p.line([-11, -3, 11, -3], '#8a7a5c', 3.4);
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.ellipse(2, -58, 19, 18, 0, 0, TAU);
  p.ctx.fillStyle = '#c8cbd0';
  p.ctx.fill();
  p.ctx.clip();
  p.at(2, -60, () =>
    drawFace(
      p,
      {
        r: 21,
        cheeks: 1,
        skin: '#d5d6d3',
        shade: '#a3acbb',
        iris: '#5b6b8c',
        brows: '#6a6474',
        eyes: 1.12,
        line: 0.85,
      },
      LONELY,
      t,
    ),
  );
  p.ctx.restore();
  p.oval(2, -58, 19, 18, null, LINE, 1.7);
  p.curve([-10, -73, 2, -80, 14, -73], CREAM, 1.6);
}
