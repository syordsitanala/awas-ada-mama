import { TV_TEXT } from '../../../content/tv';
import { TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { AMBER, LINE, PAPER } from '../palette';
import type { CelPen } from '../pen';
import { drawLayer, SCREEN_HEIGHT, SCREEN_WIDTH, type Layer, type Show } from './show';

const snow: Layer = {
  width: SCREEN_WIDTH,
  paint(b) {
    b.ctx.fillStyle = '#7d8488';
    b.ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    for (let i = 0; i < 1500; i++) {
      b.ctx.fillStyle = b.pick(['#b9beb8', '#e2e2d4', '#4d5560', '#3a4250', '#9aa0a0']);
      b.ctx.fillRect(b.between(-4, SCREEN_WIDTH), b.between(0, SCREEN_HEIGHT), b.between(1.5, 5), 1.6);
    }
  },
};

/** Semut TV: no signal, so the ants hold their own parade. */
export const semut: Show = {
  layers: [snow],
  draw(p, [noise], time) {
    const t = onTwos(time);
    const frame = Math.floor(time * 24);
    p.at(
      frame % 2 ? SCREEN_WIDTH : 0,
      0,
      () => drawLayer(p, noise, SCREEN_WIDTH, 0, ((frame * 53) % 150) - 150),
      0,
      frame % 2 ? -1 : 1,
      1,
    );
    p.at(
      frame % 2 ? SCREEN_WIDTH : 0,
      0,
      () => drawLayer(p, noise, SCREEN_WIDTH, 0, (frame * 53) % 150),
      0,
      frame % 2 ? -1 : 1,
      1,
    );
    p.rect(0, ((time * 70) % 190) - 24, SCREEN_WIDTH, 22, 'rgba(255,255,255,.13)');
    p.rect(0, 60, SCREEN_WIDTH, 90, 'rgba(38,46,66,.42)');
    const { parade, banner } = TV_TEXT.semut;
    const march = ((time * 26) % 440) - 210;
    for (let i = 0; i < parade.length; i++) {
      const step = Math.sin(t * 11 + i * 1.3);
      drawAnt(p, march + i * 44, 122 - Math.abs(step) * 2.5, step, parade.charAt(i));
    }
    // A cloth banner on two bamboo poles.
    const wave = Math.sin(time * 3) * 1.6;
    p.line([38, 8, 38, 52], '#6b4630', 3.4);
    p.line([174, 8, 174, 52], '#6b4630', 3.4);
    p.path(
      (c) => {
        c.moveTo(38, 14);
        c.quadraticCurveTo(106, 18 + wave, 174, 14);
        c.lineTo(174, 41);
        c.quadraticCurveTo(106, 46 - wave, 38, 41);
        c.closePath();
      },
      '#e9d9ae',
      LINE,
      1.6,
    );
    p.text(banner, 106, 36, 17, '#4b3226', { maxWidth: 124, face: 'display' });
  },
};

function drawAnt(p: CelPen, x: number, y: number, step: number, letter: string): void {
  const body = '#7a4a3a';
  const shade = '#523030';
  const part = (cx: number, cy: number, rx: number, ry: number) =>
    p.cel(
      (c) => c.ellipse(cx, cy, rx, ry, 0, 0, TAU),
      body,
      shade,
      (c) => c.ellipse(cx, cy + ry * 0.7, rx * 1.1, ry * 0.7, 0, 0, TAU),
      1.5,
    );
  p.at(x, y, () => {
    for (let i = 0; i < 3; i++) {
      const swing = step * (i % 2 ? 4 : -4);
      p.line([-6 + i * 6, 3, -8 + i * 6 + swing, 10, -9 + i * 7 + swing, 16], LINE, 1.9);
    }
    p.line([-2, -4, -3, -28], '#6b4630', 2.4);
    part(-14, -2, 11, 8.4);
    part(0, 0, 6.6, 5.6);
    p.curve([15, -13, 19, -21, 25, -21 + step], LINE, 1.5);
    p.curve([11, -13, 12, -22, 17, -24 - step], LINE, 1.5);
    part(13, -5, 9.6, 9);
    p.oval(15, -6.4, 3.4, 4, PAPER, LINE, 1);
    p.oval(16, -6, 1.6, 2.1, '#35211c');
    p.curve([15, 0.4, 18, 2, 20.4, -0.6], LINE, 1.1);
    p.box(-15, -51, 24, 25, 3, '#e9d9ae', LINE, 1.5);
    p.text(letter, -3, -31.5, 19, '#6b4630', { face: 'display' });
    p.oval(24, -28 + step, 3.4, 3.8, AMBER, LINE, 1);
  });
}
