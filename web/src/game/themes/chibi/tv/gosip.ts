import { TV_TEXT } from '../../../content/tv';
import { drawBust } from '../characters/bust';
import { hairBack, hairTop, PARTED, rollers } from '../characters/hair';
import { CREAM, INK, MUTED, WHITE, WOOD, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import { drawCloud, fillScreen, type TvScene } from './scene';

const LEFT_HAIR = '#6b3f36';
const RIGHT_HAIR = '#2f2a45';
const leftHair = { back: hairBack(LEFT_HAIR), front: hairTop(PARTED, LEFT_HAIR, rollers) };
const rightHair = { back: hairBack(RIGHT_HAIR, true), front: hairTop(PARTED, RIGHT_HAIR) };

/** Gosip Tetangga: two neighbours take turns over the vegetable cart. */
export const drawGosip: TvScene = (p, t) => {
  const turn = Math.floor(t / 1.7) % 4;
  const leftTalks = turn % 2 === 0;

  fillScreen(p, '#bfeaf2');
  p.oval(30, 22, 14, 14, YELLOW);
  drawCloud(p, 176, 24, 12);
  for (let i = 0; i < 11; i++) {
    const x = i * 20;
    p.poly([x + 2, 150, x + 2, 84, x + 10, 76, x + 18, 84, x + 18, 150], '#f7b98b', INK, 1.8);
  }
  drawBust(p, 42, 86, 25, '#6cc7a5', t, {
    eye: leftTalks ? 'sus' : 'star',
    mouth: leftTalks ? 'smile' : 'o',
    lookX: 1,
    turn: 1,
    blush: 0.5,
    iris: '#7a4a2c',
    irisLight: '#ffcf8a',
    spin: t * 2,
    ...leftHair,
    clothes: (r) => {
      p.flower(-r * 0.4, r * 1.7, 3.4, WHITE);
      p.flower(r * 0.4, r * 1.4, 3.4, WHITE);
    },
  });
  drawBust(p, 170, 86, 25, '#ff9d5c', t, {
    eye: leftTalks ? 'blank' : 'sus',
    mouth: leftTalks ? 'o' : 'smile',
    lookX: -1,
    turn: -1,
    blush: 0.5,
    iris: '#5a3a6a',
    irisLight: '#e8c2ff',
    ...rightHair,
    clothes: (r) => {
      p.flower(-r * 0.3, r * 1.6, 3.4, WHITE);
      p.flower(r * 0.5, r * 1.9, 3.4, WHITE);
    },
  });
  drawCart(p);
  p.speech(TV_TEXT.gosip.lines[turn], 106, 26, 14, leftTalks ? 60 : 152, 54, 130);
};

function drawCart(p: ChibiPen): void {
  p.oval(88, 106, 9, 8, '#6fcf5f', INK, 1.8);
  p.oval(103, 105, 7, 7, '#ff6450', INK, 1.8);
  p.oval(124, 106, 10, 7, '#b9e36a', INK, 1.8);
  p.poly([110, 108, 114, 92, 119, 108], '#ff9d3c', INK, 1.8);
  p.box(74, 109, 64, 22, 5, WOOD, INK, 2.2);
  p.text(TV_TEXT.gosip.cart, 106, 125, 13, CREAM, { stroke: INK, strokeWidth: 3 });
  p.oval(88, 138, 8, 8, MUTED, INK, 2);
  p.oval(124, 138, 8, 8, MUTED, INK, 2);
}
