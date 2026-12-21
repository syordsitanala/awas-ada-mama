import { ROOM_TEXT } from '../../content/room';
import { BLUE, BUTTER, LILAC, LINE, MINT, PAPER, PINK, ROSE, SAGE, WHITE, WOOD, WOOD_SHADE } from './palette';
import type { SketchPen } from './pen';
import type { Watercolor } from './wash';

/** Where the picture of the TV is. */
export const SCREEN = { x: 621, y: 164 } as const;

/** TV and the crate it stands on. The picture, the knobs and the sprout are drawn every frame. */
export function paintTvSet(p: SketchPen, w: Watercolor): void {
  paintCrate(p, w);
  paintTvBody(p, w);
}

export function paintTvBody(p: SketchPen, w: Watercolor): void {
  for (const x of [640, 826]) p.tile(x, 344, 28, 16, 6, '#e58b9c', LINE, 2.4);
  const body = (c: CanvasRenderingContext2D) => c.roundRect(600, 142, 286, 210, 40);
  w.wash(body, '#f9b9c5', '#e07a90', [600, 142, 286, 210], 0.9);
  p.tile(600, 142, 286, 210, 40, null, LINE, 3);
  p.sketch([636, 152, 730, 149, 836, 152], 'rgba(255,255,255,.75)', 5);
  p.tile(610, 154, 234, 170, 26, PAPER, LINE, 2.6);
  for (let i = 0; i < 3; i++) p.sketch([854, 262 + i * 12, 863, 263 + i * 12, 873, 262 + i * 12], '#d9788d', 3.4);
  p.flower(638, 338, 6, WHITE, LINE);
  p.star(662, 338, 7, BUTTER, LINE, 1.7, 0.2);
  p.heart(836, 337, 6.4, ROSE, LINE, 1.7);
}

function paintCrate(p: SketchPen, w: Watercolor): void {
  const box = [592, 354, 304, 62] as const;
  p.round(744, 416, 160, 8, 'rgba(91,70,80,.16)', null);
  w.wash((c) => c.roundRect(...box, 8), WOOD, '#b98458', box);
  w.crayon(box, WOOD_SHADE, 30, 80, 0, 0.4);
  p.tile(...box, 8, null, LINE, 2.7);
  p.tile(603, 364, 282, 44, 6, '#a87c5c', LINE, 2.3);
  // Biscuit tin.
  p.tile(616, 372, 74, 35, 7, BLUE, LINE, 2.3);
  p.tile(612, 366, 82, 10, 4, BUTTER, LINE, 2);
  p.text(ROOM_TEXT.tin.label, 653, 390, 13, WHITE);
  p.text(ROOM_TEXT.tin.truth, 653, 402, 10, WHITE);
  // Books.
  for (const [x, height, color] of [
    [704, 32, PINK],
    [716, 36, BUTTER],
    [728, 30, MINT],
  ] as const) {
    p.tile(x, 407 - height, 12, height, 2.5, color, LINE, 2);
  }
  p.at(750, 407, () => p.tile(-6, -32, 12, 32, 2.5, LILAC, LINE, 2), 0.22);
  paintPiggyBank(p);
  // Jar of sweets.
  p.tile(846, 376, 28, 31, 8, 'rgba(255,255,255,.75)', LINE, 2);
  for (const [x, y, color] of [
    [853, 401, ROSE],
    [862, 402, SAGE],
    [868, 397, BUTTER],
    [857, 394, BLUE],
  ] as const) {
    p.oval(x, y, 4, 4, color);
  }
  p.tile(849, 370, 22, 8, 3, ROSE, LINE, 1.9);
}

/** A clay hen for saving coins, sold at every night market. */
function paintPiggyBank(p: SketchPen): void {
  p.at(802, 407, () => {
    p.blob([-24, -8, -30, -26, -18, -20, 0, -20, 10, -34, 22, -30, 24, -14, 16, -2, -14, 0], '#f0a06f', LINE, 2.3);
    p.puff(
      [
        [9, -34, 3.4],
        [15, -37, 3.8],
        [21, -34, 3.2],
      ],
      ROSE,
      LINE,
      1.6,
    );
    p.poly([23, -27, 31, -24, 23, -21], BUTTER, LINE, 1.7);
    p.oval(17, -26, 1.8, 2.2, LINE);
    p.sketch([-10, -12, -2, -7, 6, -12], WHITE, 2.6);
    p.line([-9, -19, 1, -19.6], LINE, 2.4);
  });
}
