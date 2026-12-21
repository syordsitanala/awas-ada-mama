import { ROOM_TEXT } from '../../content/room';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { paintDoorway } from './door';
import { paintTvSet } from './furniture';
import {
  APRICOT,
  BUTTER,
  LINE,
  MINT,
  PAPER,
  PINK,
  ROSE,
  SAGE,
  SCALE_SHADE,
  SKY,
  WHITE,
  WOOD,
  WOOD_SHADE,
} from './palette';
import { SketchPen } from './pen';
import { Watercolor } from './wash';

export const FLOOR = 402;

/** A burrow under a tree: earth above, a round window, and everything a little crooked. Never moves. */
export function paintRoom(ctx: CanvasRenderingContext2D): void {
  const p = new SketchPen(ctx);
  const w = new Watercolor(ctx, 41);
  paintWall(p, w);
  paintFloor(p, w);
  paintCeiling(p, w);
  paintDoorway(p, w);
  paintCalendar(p);
  paintSchoolBag(p, w);
  paintPlant(p, w);
  paintTvSet(p, w);
  paintRug(p, w);
  w.grain([0, 0, STAGE_WIDTH, STAGE_HEIGHT], '#a9806c', 0.16);
}

function paintWall(p: SketchPen, w: Watercolor): void {
  w.wash((c) => c.rect(0, 0, STAGE_WIDTH, FLOOR + 4), '#fdeae0', '#eebfae', [0, 0, STAGE_WIDTH, FLOOR], 0.8);
  // Wallpaper with little sprouts and dots.
  for (let row = 0; row < 6; row++) {
    for (let i = 0; i < 16; i++) {
      const [x, y] = [28 + i * 62 + (row % 2) * 31, 84 + row * 56];
      if ((i + row) % 2) p.oval(x, y, 2.6, 2.6, '#f3c4bb');
      else {
        p.sketch([x, y + 7, x + 1, y - 2], '#dfb7a4', 1.7);
        p.oval(x - 4, y - 4, 4.4, 2.4, '#cfe0c4', null, 0, 0.6);
        p.oval(x + 5, y - 5, 4.4, 2.4, '#cfe0c4', null, 0, -0.6);
      }
    }
  }
}

function paintFloor(p: SketchPen, w: Watercolor): void {
  const box = [0, FLOOR, STAGE_WIDTH, STAGE_HEIGHT - FLOOR] as const;
  w.wash((c) => c.rect(...box), '#f8dfc0', '#dca978', box, 0.9);
  w.crayon(box, '#c98f60', 90, 60, 0, 0.22);
  p.line([0, FLOOR, STAGE_WIDTH, FLOOR], LINE, 2.6);
  for (const x of [-260, -90, 90, 270, 450, 640, 830, 1010, 1190]) {
    const far = 480 + (x - 480) * 0.62;
    p.sketch([far, FLOOR + 3, (far + x) / 2, 470, x, 544], '#d0a078', 2);
  }
}

/** Earth, pebbles and roots. */
function paintCeiling(p: SketchPen, w: Watercolor): void {
  const earth = (c: CanvasRenderingContext2D) => {
    c.moveTo(-6, -6);
    c.lineTo(966, -6);
    c.lineTo(966, 84);
    c.bezierCurveTo(900, 40, 800, 26, 700, 27);
    c.bezierCurveTo(610, 18, 540, 27, 470, 23);
    c.bezierCurveTo(380, 28, 300, 18, 230, 27);
    c.bezierCurveTo(130, 28, 60, 44, -6, 88);
    c.closePath();
  };
  w.wash(earth, '#dcb596', '#a87855', [0, 0, STAGE_WIDTH, 80]);
  p.path(earth, null, LINE, 2.6);
  for (const [x, y, r] of [
    [196, 12, 6],
    [214, 17, 4],
    [600, 10, 6],
    [668, 13, 4.5],
    [370, 11, 4.5],
    [892, 20, 7],
    [22, 30, 6],
  ]) {
    p.round(x, y, r * 1.3, r, '#efd9c4', '#a87855', 1.8);
  }
  for (const [x, y, length, sway] of [
    [252, 25, 26, 7],
    [282, 22, 16, -5],
    [612, 21, 22, 6],
    [650, 24, 34, -8],
    [15, 78, 26, 6],
    [944, 66, 30, -6],
  ]) {
    p.sketch([x, y, x + sway, y + length * 0.55, x + sway * 0.3, y + length], '#a87855', 2.6);
    p.sketch([x + sway * 0.8, y + length * 0.5, x + sway * 1.8, y + length * 0.8], '#a87855', 2);
  }
}

function paintCalendar(p: SketchPen): void {
  const { day, date, note } = ROOM_TEXT.calendar;
  p.at(
    318,
    164,
    () => {
      p.line([0, -48, -16, -36], LINE, 1.8);
      p.line([0, -48, 16, -36], LINE, 1.8);
      p.tile(-31, -38, 64, 78, 7, 'rgba(91,70,80,.14)', null);
      p.tile(-33, -40, 64, 78, 7, PAPER, LINE, 2.4);
      p.path((c) => c.roundRect(-32, -39, 62, 21, [6, 6, 0, 0]), ROSE);
      p.text(day, -1, -23, 14, WHITE);
      p.text(date, -1, 15, 34, LINE);
      p.text(note, -1, 32, 13.5, '#c93f58');
    },
    -0.05,
  );
}

function paintSchoolBag(p: SketchPen, w: Watercolor): void {
  p.at(314, 372, () => {
    p.sketch([-13, -30, 0, -44, 13, -30], LINE, 4.4);
    const bag = (c: CanvasRenderingContext2D) => c.roundRect(-30, -32, 60, 66, [24, 24, 13, 13]);
    w.wash(bag, '#f39aa9', '#d25f78', [-30, -32, 60, 66]);
    p.tile(-30, -32, 60, 66, 20, null, LINE, 2.7);
    p.tile(-21, -1, 42, 26, 8, '#fbd3da', LINE, 2.2);
    p.sketch([-21, 8, 0, 11, 21, 8], LINE, 1.9);
    p.star(0, 13, 7, BUTTER, LINE, 1.8);
  });
}

function paintPlant(p: SketchPen, w: Watercolor): void {
  p.at(42, 404, () => {
    for (const [angle, length, color] of [
      [-0.62, 74, SAGE],
      [0.6, 78, SAGE],
      [-0.24, 108, '#a9d8b8'],
      [0.26, 100, '#a9d8b8'],
    ] as const) {
      p.at(
        0,
        -34,
        () => {
          p.blob([0, 0, -13, -length * 0.4, 0, -length, 13, -length * 0.4], color, LINE, 2.4);
          p.sketch([0, -8, 0.6, -length * 0.5, 0, -length * 0.8], '#5f9c7a', 1.8);
        },
        angle,
      );
    }
    const pot = (c: CanvasRenderingContext2D) => {
      c.moveTo(-27, -40);
      c.lineTo(27, -40);
      c.lineTo(20, 0);
      c.quadraticCurveTo(0, 4, -20, 0);
      c.closePath();
    };
    w.wash(pot, APRICOT, '#d98a58', [-27, -40, 54, 42]);
    p.path(pot, null, LINE, 2.6);
    p.tile(-31, -47, 62, 13, 6, '#ffd9b0', LINE, 2.4);
    // It has a face, because why not.
    p.oval(-8, -21, 2.2, 2.8, LINE);
    p.oval(8, -21, 2.2, 2.8, LINE);
    p.arc(0, -20, 3.4, 0.3, 2.8, LINE, 1.8);
  });
}

function paintRug(p: SketchPen, w: Watercolor): void {
  for (let i = 0; i < 9; i++) {
    const y = 454 + i * 5.6;
    const edge = 208 * Math.sqrt(Math.max(0, 1 - ((y - 476) / 46) ** 2));
    for (const side of [-1, 1]) p.sketch([470 + side * edge, y, 470 + side * (edge + 11), y + 1.5], LINE, 1.9);
  }
  const oval = (scale: number) => (c: CanvasRenderingContext2D) =>
    c.ellipse(470, 476, 210 * scale, 46 * scale, 0, 0, Math.PI * 2);
  w.wash(oval(1), MINT, '#79b896', [260, 430, 420, 92]);
  p.round(470, 476, 210, 46, null, LINE, 2.6);
  p.path(oval(0.84), PINK);
  p.path(oval(0.68), PAPER);
  p.path(oval(0.54), SKY);
  // Cushion.
  p.round(470, 448, 74, 17, WOOD, LINE, 2.4);
  p.sketch([404, 450, 470, 460, 536, 450], WOOD_SHADE, 1.8);
  p.round(470, 440, 46, 9, SCALE_SHADE, null);
}
