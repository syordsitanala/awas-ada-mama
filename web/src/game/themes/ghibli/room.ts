import { ROOM_TEXT } from '../../content/room';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { paintBoard } from './board';
import { Brush, mix } from './brush';
import { paintFoliage } from './nature';
import { AMBER, CREAM, LEAF, MOSS, PAPER, TEAL } from './palette';
import { paintSideboard, paintTvSet } from './furniture';
import { CelPen } from './pen';
import { WINDOW } from './window';

export const DOOR = { x: 86, y: 104, w: 176, h: 302 } as const;
export const FLOOR = 406;

/** The old wooden house, painted once. The window and the door are holes that other files fill. */
export function paintRoom(ctx: CanvasRenderingContext2D): void {
  const b = new Brush(ctx, 77);
  const p = new CelPen(ctx);
  paintWall(b);
  paintFloor(b);
  paintMat(b);
  paintLeftCorner(b, p);
  paintRightCorner(b, p);
  paintDoorFrame(b);
  paintWindowFrame(b);
  paintSideboard(b, p);
  paintTvSet(b, p);
  bakeLight(b);
  lightVents(b);
  cutOpenings(ctx);
}

function paintWall(b: Brush): void {
  for (let x = -8; x < STAGE_WIDTH;) {
    const w = b.between(27, 39);
    paintBoard(b, [x, 0, w, FLOOR], mix('#5f412f', '#805a3f', b.rng()), 24);
    if (b.rng() < 0.4) b.dab(x + w * b.between(0.3, 0.7), b.between(60, 380), 2.6, 4.6, '#3a2520', 0.8);
    x += w;
  }
  paintBoard(b, [0, 0, STAGE_WIDTH, 20], '#4c3226', 30);
  paintBoard(b, [0, 300, STAGE_WIDTH, 11], '#6d4a33', 30);
  b.ctx.fillStyle = 'rgba(24,14,22,.4)';
  b.ctx.fillRect(0, 20, STAGE_WIDTH, 7);
  b.ctx.fillRect(0, 311, STAGE_WIDTH, 5);
}

function paintFloor(b: Brush): void {
  const edges = [FLOOR, 420, 438, 461, 490, 524, 562];
  for (let i = 0; i < edges.length - 1; i++) {
    let x = -b.between(0, 160);
    while (x < STAGE_WIDTH) {
      const w = b.between(190, 330);
      paintBoard(b, [x, edges[i], w, edges[i + 1] - edges[i]], mix('#4b3126', '#6b4833', b.rng()), 16);
      x += w;
    }
  }
  const { ctx } = b;
  const shade = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 16);
  shade.addColorStop(0, 'rgba(20,11,20,.75)');
  shade.addColorStop(1, 'rgba(20,11,20,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, FLOOR, STAGE_WIDTH, 16);
}

/** Woven pandan mat, in perspective. */
function paintMat(b: Brush): void {
  const { ctx } = b;
  const top = 424;
  const bottom = 512;
  const edge = (t: number) => [300 - 62 * t, 652 + 62 * t] as const;
  ctx.fillStyle = 'rgba(18,10,18,.45)';
  ctx.beginPath();
  ctx.moveTo(298, top + 3);
  ctx.lineTo(656, top + 3);
  ctx.lineTo(720, bottom + 5);
  ctx.lineTo(232, bottom + 5);
  ctx.fill();
  const outline = (c: CanvasRenderingContext2D) => {
    c.moveTo(300, top);
    c.lineTo(652, top);
    c.lineTo(714, bottom);
    c.lineTo(238, bottom);
    c.closePath();
  };
  b.area(outline, '#a07f50', [238, top, 476, bottom - top], ['#b3915d', '#8e6e45', '#c2a06a'], {
    count: 90,
    length: 70,
    width: 5,
    sway: 0.06,
    alpha: 0.4,
  });
  // Strips cross over and under, so every second one catches the light.
  ctx.save();
  ctx.beginPath();
  outline(ctx);
  ctx.clip();
  ctx.lineCap = 'butt';
  let y = top;
  for (let row = 0; y < bottom; row++) {
    const t = (y - top) / (bottom - top);
    const height = 2.2 + t * 2.4;
    const [left, right] = edge(t);
    const cell = 8 + t * 5;
    for (let x = left - cell, i = 0; x < right; x += cell, i++) {
      const border = row < 3 || y > bottom - 14 || x - left < cell * 1.6 || right - x < cell * 2.6;
      const over = (i + row) % 2 === 0;
      const tone = border ? (over ? '#62806a' : '#3f5b52') : over ? '#c7a56c' : '#7d5f3e';
      ctx.globalAlpha = border ? 0.75 : over ? 0.5 : 0.42;
      ctx.strokeStyle = mix(tone, '#4d3628', b.between(0, 0.3));
      ctx.lineWidth = height * 0.8;
      ctx.beginPath();
      ctx.moveTo(x + cell * 0.1, y + height * 0.85);
      ctx.lineTo(x + cell * 0.95, y + height * 0.2);
      ctx.stroke();
    }
    y += height;
  }
  ctx.restore();
}

/** Straw hat, a cloth on a peg and a clay water jar. */
function paintLeftCorner(b: Brush, p: CelPen): void {
  const { ctx } = b;
  b.area(
    (c) => {
      c.moveTo(16, 214);
      c.quadraticCurveTo(30, 206, 46, 212);
      c.quadraticCurveTo(56, 262, 50, 322);
      c.quadraticCurveTo(34, 330, 14, 320);
      c.closePath();
    },
    '#54705c',
    [10, 206, 48, 122],
    ['#48624f', '#6d8a6d', '#3c5346'],
    { count: 40, length: 60, width: 4, angle: 1.55, sway: 0.1, alpha: 0.6 },
  );
  for (let y = 226; y < 320; y += 15) b.stroke(33, y, 40, 3, 0.04, '#c3b98a', 0.55, 2);
  b.area(
    (c) => {
      c.moveTo(33, 128);
      c.quadraticCurveTo(52, 158, 72, 182);
      c.quadraticCurveTo(34, 200, -6, 182);
      c.quadraticCurveTo(16, 158, 33, 128);
    },
    '#b8935a',
    [-6, 128, 78, 70],
    ['#cba86c', '#98754a', '#d9ba80'],
    { count: 34, length: 22, width: 2, angle: 1.2, sway: 1.4, alpha: 0.7 },
  );
  ctx.strokeStyle = 'rgba(74,48,34,.7)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    ctx.beginPath();
    ctx.ellipse(33, 128 + 56 * t, 39 * t, 9 * t, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
  b.dab(40, 414, 42, 7, '#180e18', 0.5);
  b.area(
    (c) => {
      c.moveTo(22, 340);
      c.bezierCurveTo(-14, 356, -10, 402, 16, 416);
      c.lineTo(58, 416);
      c.bezierCurveTo(84, 402, 88, 356, 52, 340);
      c.closePath();
    },
    '#9a5f3f',
    [-10, 338, 96, 80],
    ['#7c4a35', '#b67a50', '#86523a'],
    { count: 60, length: 34, width: 4, sway: 0.3, alpha: 0.5 },
  );
  b.stroke(62, 366, 34, 5, 1.2, '#e0a86c', 0.5, 4);
  p.oval(37, 340, 20, 5, '#3c2320', '#5b382a', 3);
  p.oval(37, 337, 24, 5.4, '#7a5136');
  p.oval(37, 335.6, 22, 4, '#936645');
  p.oval(37, 333, 3.4, 2.6, '#6b4630');
}

/** Family photo, tear-off calendar, umbrella and a fern in an old tin. */
function paintRightCorner(b: Brush, p: CelPen): void {
  paintBoard(b, [902, 104, 46, 56], '#4e3224', 10);
  p.rect(907, 109, 36, 46, '#b9ab8c');
  p.rect(907, 109, 36, 46, 'rgba(120,88,60,.35)');
  p.oval(918, 128, 5, 6, '#7d6552');
  p.oval(932, 126, 5.4, 6.4, '#6d5748');
  p.box(910, 134, 15, 21, 6, '#8d7d66');
  p.box(925, 133, 15, 22, 6, '#6b6a62');
  p.oval(925, 140, 4, 4.8, '#8a705c');
  p.box(918, 145, 14, 10, 5, '#a3936f');

  p.rect(901, 178, 48, 58, 'rgba(24,14,22,.4)');
  p.rect(899, 175, 48, 58, '#e6d8b6');
  p.rect(899, 175, 48, 13, TEAL);
  p.text(ROOM_TEXT.calendar.day, 923, 185, 9.5, PAPER);
  p.text(ROOM_TEXT.calendar.date, 923, 216, 25, '#4b3226');
  p.text(ROOM_TEXT.calendar.note, 923, 228, 9.5, '#8d5a3c');

  p.line([930, 262, 912, 404], '#33262c', 3.4);
  b.area(
    (c) => {
      c.moveTo(931, 272);
      c.quadraticCurveTo(946, 330, 922, 392);
      c.lineTo(910, 390);
      c.quadraticCurveTo(912, 326, 931, 272);
    },
    '#33566a',
    [908, 270, 36, 122],
    ['#26435a', '#4d7484', '#1f3549'],
    { count: 24, length: 60, width: 4, angle: 1.7, sway: 0.1, alpha: 0.6 },
  );
  p.curve([930, 262, 934, 250, 942, 256], '#7a5136', 3.4);

  paintFoliage(b, 942, 352, 26, 30, ['#1c3530', '#365a3c', MOSS, LEAF, '#a5c06e'], 5, -1);
  b.area(
    (c) => {
      c.moveTo(922, 376);
      c.lineTo(964, 376);
      c.lineTo(962, 414);
      c.lineTo(926, 414);
      c.closePath();
    },
    '#8f8f84',
    [920, 374, 44, 42],
    ['#a9a596', '#6d7372', '#c0b698'],
    { count: 20, length: 26, width: 4, sway: 0.1, alpha: 0.5 },
  );
}

function paintDoorFrame(b: Brush): void {
  const { x, y, w, h } = DOOR;
  // Carved vent above the door, as in many old houses.
  paintBoard(b, [x - 13, y - 46, w + 26, 36], '#59392a', 16);
  for (let i = 0; i < 9; i++) {
    const cx = x + 10 + i * 19.6;
    b.dab(cx, y - 28, 7, 10, '#e9b867', 0.95);
    b.dab(cx, y - 28, 3.2, 5, '#59392a');
  }
  paintBoard(b, [x - 14, y - 13, 14, h + 13], '#6f4a33', 14);
  paintBoard(b, [x + w, y - 13, 14, h + 13], '#6f4a33', 14);
  paintBoard(b, [x - 18, y - 14, w + 36, 14], '#7a5238', 14);
}

function paintWindowFrame(b: Brush): void {
  const { x, y, w, h } = WINDOW;
  paintBoard(b, [x - 12, y - 12, 12, h + 22], '#6f4a33', 14);
  paintBoard(b, [x + w, y - 12, 12, h + 22], '#6f4a33', 14);
  paintBoard(b, [x - 18, y - 14, w + 36, 14], '#7a5238', 14);
  paintBoard(b, [x - 20, y + h, w + 40, 13], '#8a5f40', 18);
  b.ctx.fillStyle = 'rgba(24,14,22,.45)';
  b.ctx.fillRect(x - 18, y + h + 13, w + 36, 6);
}

/** Dark and cool towards the edges, warm under the lamp. */
function bakeLight(b: Brush): void {
  const { ctx } = b;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const dusk = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
  dusk.addColorStop(0, '#6a70a4');
  dusk.addColorStop(0.3, '#b4adc4');
  dusk.addColorStop(0.72, '#d2c6cc');
  dusk.addColorStop(1, '#8f92bd');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const edges = ctx.createRadialGradient(610, 210, 90, 590, 250, 600);
  edges.addColorStop(0, '#ffffff');
  edges.addColorStop(0.4, '#c3bcd2');
  edges.addColorStop(0.75, '#7f8ab8');
  edges.addColorStop(1, '#5a6a9c');
  ctx.fillStyle = edges;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.restore();
  b.glow(596, 130, 360, '#ffb85c', 0.42, 'soft-light');
  b.glow(596, 130, 330, AMBER, 0.3);
  b.glow(560, 440, 260, CREAM, 0.12);
}

/** The hallway light shines through the carved vent, so it goes on after the shadows. */
function lightVents(b: Brush): void {
  for (let i = 0; i < 9; i++) {
    const x = DOOR.x + 10 + i * 19.6;
    const y = DOOR.y - 28;
    b.dab(x, y, 6.6, 9.4, '#f2b45a');
    b.dab(x, y - 1, 4.4, 6.4, '#ffdc96', 0.8);
    b.dab(x, y, 2.6, 4.4, '#4b2f26');
  }
  b.glow(DOOR.x + DOOR.w / 2, DOOR.y - 28, 120, AMBER, 0.3);
}

function cutOpenings(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
  ctx.clearRect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
}
