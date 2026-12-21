import { TV_TEXT } from '../../../content/tv';
import { APRICOT, BUTTER, LILAC, LINE, PAPER, PINK, ROSE, SAGE, WHITE, WOOD } from '../palette';
import type { SketchPen } from '../pen';
import type { Look } from '../characters/face';
import { drawActor, drawCloud, fillScreen, type TvScene } from './scene';

const LISTENS: Look = { eyes: 'shine', mouth: 'none', brows: 'raised', nose: false };
const TALKS: Look = { eyes: 'doubt', mouth: 'none', lashes: true, nose: false };

/** Gosip Tetangga: two hens take turns over the vegetable cart. */
export const drawGosip: TvScene = (p, t) => {
  const turn = Math.floor(t / 1.7) % 4;
  const leftTalks = turn % 2 === 0;
  fillScreen(p, '#c9eaf4', '#fff3da');
  p.round(28, 22, 13, 13, BUTTER, '#e8b85a', 1.6);
  drawCloud(p, 182, 22, 11);
  for (let i = 0; i < 11; i++) {
    const x = i * 20;
    p.blob([x + 2, 152, x + 2, 92, x + 10, 80, x + 18, 92, x + 18, 152], '#fbd5b0', '#d9a077', 1.6);
  }
  drawHen(p, 42, 84, { talks: leftTalks, side: 1, skin: WHITE, clothes: '#a5d9c0', curlers: PINK }, t);
  drawHen(p, 170, 84, { talks: !leftTalks, side: -1, skin: '#f2c394', clothes: APRICOT, curlers: LILAC }, t);
  drawCart(p);
  p.speech(TV_TEXT.gosip.lines[turn], 106, 25, 13.5, leftTalks ? 62 : 150, 56, 130);
};

interface Hen {
  readonly talks: boolean;
  /** Looks to the right (1) or the left (-1). */
  readonly side: number;
  readonly skin: string;
  readonly clothes: string;
  readonly curlers: string;
}

function drawHen(p: SketchPen, x: number, y: number, { talks, side, skin, clothes, curlers }: Hen, t: number): void {
  const open = talks ? Math.abs(Math.sin(t * 13)) * 8 : 2;
  drawActor(
    p,
    x,
    y + (talks ? Math.sin(t * 13) * 1.2 : 0),
    0.52,
    {
      look: talks ? TALKS : LISTENS,
      skin,
      turn: side * 0.7,
      clothes,
      behind: () =>
        p.puff(
          [
            [-14, -47, 11],
            [2, -54, 12],
            [18, -47, 10],
          ],
          ROSE,
        ),
      front: () => {
        const beak = side * 9;
        p.blob([beak - 9, 24, beak + side * 2, 25 + open, beak + 9, 24, beak, 22], '#f0953f', LINE, 2);
        p.blob([beak - 11, 23, beak, 14, beak + 11, 23, beak, 26], '#ffb45f', LINE, 2.2);
        p.round(beak, 38 + open * 0.6, 5.4, 7, ROSE, LINE, 1.9);
        for (const [cx, cy] of [
          [-34, -27],
          [34, -27],
        ]) {
          p.at(cx, cy, () => p.tile(-9, -6, 18, 12, 5, curlers, LINE, 2), cx > 0 ? 0.6 : -0.6);
        }
      },
    },
    t,
  );
}

function drawCart(p: SketchPen): void {
  p.round(86, 104, 10, 8, SAGE, LINE, 1.8);
  p.round(103, 104, 7.4, 7.4, '#f58a78', LINE, 1.8);
  p.round(126, 105, 11, 7, '#cde89a', LINE, 1.8);
  p.blob([109, 108, 114, 90, 119, 108], APRICOT, LINE, 1.8);
  for (const x of [87, 125]) {
    p.round(x, 138, 9, 9, PAPER, LINE, 2);
    p.oval(x, 138, 2.4, 2.4, LINE);
  }
  p.tile(72, 108, 68, 24, 5, WOOD, LINE, 2.2);
  p.text(TV_TEXT.gosip.cart, 106, 125, 14, LINE);
}
