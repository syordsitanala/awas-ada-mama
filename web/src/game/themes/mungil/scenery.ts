import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { Screen } from '../../render/theme';
import { paintTvBody, SCREEN } from './furniture';
import { BUTTER, LINE, MINT, PINK, WHITE, WOOD } from './palette';
import { SketchPen } from './pen';
import { scatter } from '../../render/scatter';
import { Watercolor } from './wash';
import { paintHut } from './window';

/** The ground of each poster. Sky, weather and characters are drawn every frame. */
export type Scenery = Readonly<Record<Screen, Sprite>>;

/** Nothing on the ground is higher than this. */
export const GROUND_TOP = 220;

/** The TV on the meadow is the one from the room, but smaller. */
const TV_SCALE = 0.56;
const TV = { x: 838 - 743 * TV_SCALE, y: 468 - 360 * TV_SCALE } as const;
export const MEADOW_TV = { x: TV.x + SCREEN.x * TV_SCALE, y: TV.y + SCREEN.y * TV_SCALE, scale: TV_SCALE } as const;

export function paintScenery(scale: number): Scenery {
  const ground = (paint: (p: SketchPen, w: Watercolor) => void) =>
    paintSprite(STAGE_WIDTH, STAGE_HEIGHT - GROUND_TOP, scale, (ctx) => {
      ctx.translate(0, -GROUND_TOP);
      paint(new SketchPen(ctx), new Watercolor(ctx, 17));
    });
  return { title: ground(paintMeadow), clear: ground(paintNightHills), over: ground(paintWetHills) };
}

/** From the left edge to the right one, through heights at equal distances. */
function paintHill(p: SketchPen, w: Watercolor, heights: readonly number[], color: string, shade: string): void {
  const step = (STAGE_WIDTH + 40) / (heights.length - 1);
  const shape = (c: CanvasRenderingContext2D) => {
    c.moveTo(-20, 560);
    c.lineTo(-20, heights[0]);
    for (let i = 1; i < heights.length; i++) {
      const [from, to] = [(i - 1) * step - 20, i * step - 20];
      const middle = (from + to) / 2;
      c.bezierCurveTo(middle, heights[i - 1], middle, heights[i], to, heights[i]);
    }
    c.lineTo(980, 560);
    c.closePath();
  };
  const top = Math.min(...heights);
  w.wash(shape, color, shade, [0, top, STAGE_WIDTH, STAGE_HEIGHT - top]);
  p.path(shape, null, LINE, 2.5);
}

function paintTree(p: SketchPen, x: number, y: number, size: number, color: string): void {
  p.resize(x, y, size, () => {
    p.tile(-6, -20, 12, 26, 4, '#d9ab80', LINE, 2.2);
    p.puff(
      [
        [-17, -30, 17],
        [16, -30, 18],
        [0, -48, 21],
      ],
      color,
      LINE,
      2.2,
    );
    p.oval(-7, -34, 1.8, 2.4, LINE);
    p.oval(7, -34, 1.8, 2.4, LINE);
    p.arc(0, -32, 3, 0.3, 2.8, LINE, 1.6);
  });
}

function paintGrass(p: SketchPen, from: number, to: number, top: number, color: string): void {
  for (let i = 0; i < 46; i++) {
    const [u, v] = scatter(i);
    const [x, y] = [from + u * (to - from), top + v * (532 - top)];
    p.sketch([x - 5, y - 7, x - 2, y], color, 1.8);
    p.sketch([x + 1, y - 10, x, y], color, 1.8);
    p.sketch([x + 6, y - 6, x + 2, y], color, 1.8);
  }
}

function paintMeadow(p: SketchPen, w: Watercolor): void {
  paintHill(p, w, [330, 300, 322, 312, 300, 320, 336], '#c8c4ec', '#9d95d0');
  for (const [x, y, size, cap] of [
    [500, 303, 0.9, PINK],
    [470, 309, 0.7, '#ffd9a8'],
    [930, 318, 0.8, '#ffd9a8'],
  ] as const) {
    paintHut(p, x, y, size, cap);
  }
  paintHill(p, w, [392, 372, 380, 396, 374, 362, 384], '#bfe2c8', '#7db795');
  paintTree(p, 542, 392, 0.9, '#a9d8b8');
  paintTree(p, 926, 374, 0.8, '#f6bccb');
  paintHill(p, w, [452, 446, 456, 440, 432, 438, 446], '#a9d8ac', '#69a57e');
  paintGrass(p, 440, 960, 452, '#6fae85');
  // Stump with the TV on it.
  p.round(838, 480, 92, 13, 'rgba(70,110,85,.28)', null);
  p.blob([764, 466, 912, 466, 924, 488, 838, 494, 752, 488], '#d9ab80', LINE, 2.5);
  p.round(838, 466, 76, 11, WOOD, LINE, 2.4);
  p.resize(TV.x, TV.y, TV_SCALE, () => paintTvBody(p, w));
  for (const [x, y, petals] of [
    [488, 482, WHITE],
    [540, 512, PINK],
    [742, 522, WHITE],
    [936, 508, PINK],
    [574, 462, BUTTER],
    [806, 526, BUTTER],
  ] as const) {
    p.sketch([x, y, x + 1, y + 12], '#5f9c7a', 2);
    p.flower(x, y, 7, petals, LINE);
  }
}

function paintNightHills(p: SketchPen, w: Watercolor): void {
  paintHill(p, w, [404, 378, 396, 372, 392, 376, 398], '#b3a9e4', '#8175c4');
  for (const [x, y, size, cap] of [
    [330, 392, 1, PINK],
    [372, 400, 0.8, '#ffd9a8'],
    [618, 390, 0.9, MINT],
    [926, 398, 1, PINK],
  ] as const) {
    paintHut(p, x, y, size, cap);
  }
  paintHill(p, w, [474, 462, 480, 470, 482, 462, 474], '#9cc5c4', '#5f9aa4');
  paintGrass(p, 0, 960, 484, '#5f9aa4');
  for (const [x, y] of [
    [256, 508],
    [700, 516],
    [470, 520],
  ]) {
    p.flower(x, y, 7, WHITE, LINE);
  }
}

function paintWetHills(p: SketchPen, w: Watercolor): void {
  paintHill(p, w, [398, 380, 398, 376, 394, 378, 400], '#a9adc6', '#7b80a6');
  paintTree(p, 344, 404, 0.9, '#9fb3bb');
  paintTree(p, 612, 402, 0.8, '#9fb3bb');
  paintHill(p, w, [474, 464, 482, 470, 482, 464, 476], '#a3b8b3', '#6d8a88');
  paintGrass(p, 0, 960, 486, '#6d8a88');
  for (const [x, y, r] of [
    [352, 518, 52],
    [612, 508, 40],
    [820, 516, 104],
  ]) {
    p.round(x, y, r, r * 0.2, '#c5d6e4', '#7d93a8', 2);
  }
}
