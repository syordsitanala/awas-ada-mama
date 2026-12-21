import { TV_TEXT } from '../../../content/tv';
import { drawBust } from '../characters/bust';
import type { HeadPart } from '../characters/head';
import { INK, SKIN } from '../palette';
import { fillScreen, type TvScene } from './scene';

const SHIRT = '#cfae74';

const glassesAndMoustache: HeadPart = (p, r, line) => {
  p.oval(-r * 0.96, -r * 0.12, r * 0.2, r * 0.26, '#9b97a6', INK, line);
  p.oval(r * 0.96, -r * 0.12, r * 0.2, r * 0.26, '#9b97a6', INK, line);
  p.oval(-r * 0.3, -r * 0.5, r * 0.22, r * 0.1, 'rgba(255,255,255,.8)', null, 0, -0.4);
  p.oval(-r * 0.43, r * 0.25, r * 0.37, r * 0.37, 'rgba(210,240,255,.25)', INK, line);
  p.oval(r * 0.43, r * 0.25, r * 0.37, r * 0.37, 'rgba(210,240,255,.25)', INK, line);
  p.path(
    (c) => {
      c.moveTo(0, r * 0.53);
      c.quadraticCurveTo(-r * 0.3, r * 0.47, -r * 0.42, r * 0.67);
      c.quadraticCurveTo(-r * 0.16, r * 0.71, 0, r * 0.61);
      c.quadraticCurveTo(r * 0.16, r * 0.71, r * 0.42, r * 0.67);
      c.quadraticCurveTo(r * 0.3, r * 0.47, 0, r * 0.53);
      c.closePath();
    },
    '#6b6474',
    INK,
    line * 0.7,
  );
};

/** Kelas Pak Rumus: a sum on the blackboard, then the answer. */
export const drawRumus: TvScene = (p, t) => {
  const beat = Math.floor(t / 1.8) % 6;
  const answered = beat % 2 === 1;
  const stick = [134, 106, 112, 60 + Math.sin(t * 3) * 4];
  const chalk = 'rgba(255,255,255,.8)';

  fillScreen(p, '#b97a45');
  p.box(7, 7, 198, 114, 8, '#2f7a5e', INK, 2.5);
  p.text(TV_TEXT.rumus[Math.floor(beat / 2)][beat % 2], 70, 44, 20, answered ? '#ffe27a' : '#f2fff0', {
    maxWidth: 112,
  });
  p.poly([24, 98, 64, 98, 24, 64], null, chalk, 2.2);
  p.text('a', 16, 86, 12, chalk);
  p.text('b', 44, 113, 12, chalk);
  p.star(96, 84, 10, null, 'rgba(255,255,255,.65)', 2, t * 0.4);
  p.line(stick, INK, 5.4);
  p.line(stick, '#ffe0a0', 2.6);
  drawBust(p, 166, 84, 27, SHIRT, t, {
    eye: answered ? 'happy' : 'open',
    mouth: answered ? 'smile' : 'cat',
    iris: '#5a4632',
    lookX: -0.6,
    blink: t % 3.1 < 0.1,
    front: glassesAndMoustache,
    clothes: (r) => {
      const tie = [-r * 0.16, r * 0.92, r * 0.16, r * 0.92, r * 0.12, r * 1.7, 0, r * 1.95, -r * 0.12, r * 1.7];
      p.poly(tie, '#8a3b3b', INK, 1.4);
    },
  });
  p.limb([144, 114, 136, 120, 134, 107], 8, SHIRT, 1.8);
  p.oval(134, 105, 5.8, 5.8, SKIN, INK, 1.8);
};
