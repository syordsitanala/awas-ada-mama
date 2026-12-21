import { ROOM_TEXT } from '../../content/room';
import { Brush, mix } from './brush';
import { AMBER, CREAM, LINE, PAPER, TEAL } from './palette';
import type { CelPen } from './pen';

/** A door made of the same boards as the house, with a warning from the kid. */
export function paintDoorLeaf(ctx: CanvasRenderingContext2D, w: number, h: number, p: CelPen): void {
  const b = new Brush(ctx, 19);
  const boards = 5;
  for (let i = 0; i < boards; i++) {
    const x = (i * w) / boards;
    const color = mix('#6d4932', '#83593d', b.rng());
    b.area(
      (c) => c.rect(x, 0, w / boards, h),
      color,
      [x, 0, w / boards, h],
      [mix(color, '#2a1a20', 0.3), mix(color, '#d9a066', 0.25)],
      {
        count: 34,
        length: 110,
        width: 4,
        angle: 1.57,
        sway: 0.04,
        alpha: 0.45,
      },
    );
    p.rect(x + w / boards - 1.6, 0, 1.6, h, '#2c1b1c');
    p.rect(x + 0.6, 0, 1, h, 'rgba(255,214,150,.22)');
  }
  for (const y of [30, h - 66]) {
    b.area((c) => c.rect(8, y, w - 16, 21), '#8a5f40', [8, y, w - 16, 21], ['#73503a', '#a0744c'], {
      count: 20,
      length: 80,
      width: 4,
      sway: 0.03,
      alpha: 0.5,
    });
    p.rect(8, y + 20, w - 16, 3, 'rgba(28,16,20,.55)');
    p.rect(8, y, w - 16, 1.4, 'rgba(255,224,164,.4)');
    for (const x of [18, w - 18]) p.oval(x, y + 10, 2.4, 2.4, '#33232a');
  }
  p.oval(w - 20, 152, 8, 8, null, '#2e2430', 3.4);
  p.oval(w - 20, 144, 4, 4, '#4a3c42');
  // Drawn on a page from the exercise book.
  p.at(
    w * 0.45,
    100,
    () => {
      p.rect(-31, -21, 64, 46, 'rgba(24,14,22,.4)');
      p.rect(-33, -24, 64, 46, PAPER);
      for (let i = 0; i < 5; i++) p.rect(-33, -15 + i * 8, 64, 0.8, 'rgba(120,150,170,.45)');
      p.text(ROOM_TEXT.door, -1, 5, 21, TEAL, { face: 'display' });
      p.curve([-20, 13, 0, 8, 19, 12], AMBER, 2.4);
      p.oval(-1, -20, 2.6, 2.6, '#b38a4c', LINE, 1);
    },
    -0.05,
  );
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(34,40,84,.62)');
  shade.addColorStop(0.5, 'rgba(34,40,84,.34)');
  shade.addColorStop(1, 'rgba(34,40,84,.5)');
  p.rect(0, 0, w, h, shade);
}

/** The hallway behind the door, where the light is on. */
export function paintHallway(ctx: CanvasRenderingContext2D, w: number, h: number, p: CelPen): void {
  const b = new Brush(ctx, 41);
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#d99c55');
  wall.addColorStop(0.5, '#efc27c');
  wall.addColorStop(1, '#b87840');
  b.area((c) => c.rect(0, 0, w, h), wall, [0, 0, w, h], ['#f6d596', '#cf9450', '#e3b06a'], {
    count: 90,
    length: 70,
    width: 8,
    angle: 1.57,
    sway: 0.3,
    alpha: 0.35,
  });
  b.area((c) => c.rect(0, h - 36, w, 36), '#8f5f3a', [0, h - 36, w, 36], ['#a9764a', '#75492e'], {
    count: 24,
    length: 60,
    width: 5,
    sway: 0.05,
    alpha: 0.5,
  });
  p.rect(0, h - 40, w, 5, '#7a5136');
  p.rect(112, 52, 40, 50, '#7a5136');
  p.rect(116, 56, 32, 42, '#dfc890');
  p.path((c) => {
    c.moveTo(116, 98);
    c.lineTo(126, 78);
    c.lineTo(134, 88);
    c.lineTo(140, 80);
    c.lineTo(148, 98);
    c.closePath();
  }, '#8a9a6c');
  b.glow(w * 0.62, 20, 170, CREAM, 0.6);
}
