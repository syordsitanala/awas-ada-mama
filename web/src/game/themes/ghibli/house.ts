import { paintBoard } from './board';
import { mix, type Brush } from './brush';
import { AMBER } from './palette';
import { CelPen } from './pen';

/** Roof tiles in rows between four corners: top left, top right, bottom right, bottom left. */
export function paintRoof(b: Brush, corners: readonly number[], rows: number, color: string): void {
  const { ctx } = b;
  const [ax, ay, bx, by, cx, cy, dx, dy] = corners;
  for (let row = 0; row < rows; row++) {
    const from = row / rows;
    const to = (row + 1) / rows;
    const left = [ax + (dx - ax) * from, ay + (dy - ay) * from];
    const right = [bx + (cx - bx) * from, by + (cy - by) * from];
    const nextLeft = [ax + (dx - ax) * to, ay + (dy - ay) * to];
    const nextRight = [bx + (cx - bx) * to, by + (cy - by) * to];
    const tiles = Math.max(4, Math.round((right[0] - left[0]) / ((nextLeft[1] - left[1]) * 1.1)));
    for (let i = 0; i < tiles; i++) {
      const at = (one: number[], other: number[], t: number) => [
        one[0] + (other[0] - one[0]) * t,
        one[1] + (other[1] - one[1]) * t,
      ];
      const [x0, y0] = at(left, right, i / tiles);
      const [x1, y1] = at(left, right, (i + 1) / tiles);
      const [x2, y2] = at(nextLeft, nextRight, (i + 1) / tiles);
      const [x3, y3] = at(nextLeft, nextRight, i / tiles);
      ctx.fillStyle = mix(color, b.pick(['#1b2447', '#d9a06c', '#2a1a20']), b.between(0.04, 0.26));
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.quadraticCurveTo((x2 + x3) / 2, (y2 + y3) / 2 + (y3 - y0) * 0.24, x3, y3);
      ctx.closePath();
      ctx.fill();
    }
    b.stroke((nextLeft[0] + nextRight[0]) / 2, nextLeft[1] + 0.6, nextRight[0] - nextLeft[0], 1.4, 0, '#1c1524', 0.5);
  }
}

/** The kid's house from far away, 150 wide, with the middle of its floor at the origin. */
export function paintSmallHouse(b: Brush): void {
  const { ctx } = b;
  const p = new CelPen(ctx);
  b.dab(4, 14, 104, 12, '#0f1830', 0.5);
  for (let i = 0; i < 9; i++) paintBoard(b, [-56 + i * 12.6, -46, 12.6, 48], mix('#5a3f33', '#74523c', b.rng()), 5);
  // Kitchen at the side.
  for (let i = 0; i < 4; i++) paintBoard(b, [56 + i * 9, -30, 9, 32], mix('#4c372f', '#5f4536', b.rng()), 4);
  paintRoof(b, [50, -48, 82, -42, 100, -24, 54, -24], 4, '#6b4a42');
  // Lit window and an open door.
  p.rect(-40, -36, 34, 24, '#ffcf7c');
  p.rect(-40, -36, 34, 5, '#e59a4c');
  p.rect(10, -38, 20, 40, '#f0ab58');
  p.rect(10, -38, 20, 6, '#c97f42');
  for (const x of [-40, -24, -7.6]) p.rect(x, -36, 1.8, 24, '#4b3226');
  p.rect(-42, -13, 38, 2.4, '#8a5f40');
  p.rect(8, -40, 2.4, 42, '#4b3226');
  p.rect(29.6, -40, 2.4, 42, '#4b3226');
  paintRoof(b, [-42, -84, 38, -84, 74, -42, -76, -42], 7, '#7d5144');
  b.stroke(-2, -85, 84, 4, 0, '#4b3436', 0.95);
  // Veranda, water jar and a bench.
  for (const x of [-68, -34, 36, 66]) p.rect(x, -43, 3, 50, '#4a3229');
  paintBoard(b, [-72, 2, 142, 7], '#7a5640', 6);
  p.oval(-52, -5, 7, 8, '#8a5a41');
  p.oval(-52, -12, 5, 2, '#3c2320');
  p.rect(40, -6, 20, 2.6, '#8a6a45');
  b.glow(-22, -22, 74, AMBER, 0.55);
  b.glow(20, -10, 62, AMBER, 0.45);
}

const DOORWAY = { x: 88, y: 190, w: 126, h: 280 } as const;
export { DOORWAY };

/** The front of the house from close by, for the game over picture. The doorway is lit. */
export function paintHouseFront(b: Brush): void {
  const { ctx } = b;
  const p = new CelPen(ctx);
  const { x, y, w, h } = DOORWAY;
  for (let i = 0; i < 12; i++) paintBoard(b, [-14 + i * 29, 96, 29, 380], mix('#3d2f38', '#54403f', b.rng()), 26);
  paintBoard(b, [-10, 360, 346, 12], '#4a3738', 16);
  const light = ctx.createLinearGradient(0, y, 0, y + h);
  light.addColorStop(0, '#ffd488');
  light.addColorStop(0.6, '#f3aa55');
  light.addColorStop(1, '#c97a3c');
  b.area((c) => c.rect(x, y, w, h), light, [x, y, w, h], ['#ffe2a4', '#eda04e', '#f7bd6c'], {
    count: 60,
    length: 80,
    width: 9,
    angle: 1.57,
    sway: 0.2,
    alpha: 0.32,
  });
  paintBoard(b, [x - 14, y - 12, 14, h + 14], '#5b4136', 14);
  paintBoard(b, [x + w, y - 12, 14, h + 14], '#5b4136', 14);
  paintBoard(b, [x - 20, y - 14, w + 40, 14], '#6b4c3b', 12);
  // A closed window with light between the slats.
  paintBoard(b, [246, 224, 66, 88], '#4a3531', 10);
  for (let i = 0; i < 8; i++) p.rect(252, 232 + i * 9.6, 54, 2.2, '#d98f4a');
  paintRoof(b, [-10, 6, 300, 20, 372, 132, -30, 120], 9, '#4b3a48');
  b.stroke(166, 128, 420, 6, 0.03, '#2b2030', 0.9);
  // Stone step, jar and slippers.
  b.area((c) => c.roundRect(40, 468, 222, 22, 6), '#5c6070', [40, 468, 222, 22], ['#757a88', '#454a5e', '#8d8f96'], {
    count: 26,
    length: 40,
    width: 5,
    alpha: 0.5,
  });
  b.area((c) => c.ellipse(286, 446, 28, 34, 0, 0, Math.PI * 2), '#6f4a40', [256, 410, 60, 72], ['#855a48', '#533539'], {
    count: 30,
    length: 30,
    width: 5,
    sway: 0.5,
    alpha: 0.5,
  });
  p.oval(286, 415, 18, 5, '#2b1c26');
  b.glow(x + w / 2, y + 150, 230, AMBER, 0.42);
}
