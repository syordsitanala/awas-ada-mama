import { paintSprite, type Sprite } from '../../render/sprite';
import { lerp } from '../../render/math';
import { BUTTER, EYE, LINE, PINK, ROSE, SAGE, WHITE, WOOD } from './palette';
import { SketchPen } from './pen';
import { Watercolor } from './wash';

const X = 470;
const Y = 150;
const R = 68;

/** The parts of the window that never move. */
export interface WindowArt {
  readonly frame: Sprite;
  readonly hills: Sprite;
}

export function paintWindow(scale: number): WindowArt {
  return { frame: paintFrame(scale), hills: paintHills(scale) };
}

const FRAME = { x: X - 126, y: Y - 92, w: 252, h: 184 } as const;

/** Round frame with a hole in it, and curtains. */
function paintFrame(scale: number): Sprite {
  return paintSprite(FRAME.w, FRAME.h, scale, (ctx) => {
    ctx.translate(-FRAME.x, -FRAME.y);
    const p = new SketchPen(ctx);
    const w = new Watercolor(ctx, 29);
    w.wash((c) => c.arc(X, Y, R + 12, 0, Math.PI * 2), WOOD, '#b98458', [X - 80, Y - 80, 160, 160]);
    p.round(X, Y, R + 12, R + 12, null, LINE, 2.6);
    ctx.globalCompositeOperation = 'destination-out';
    p.oval(X, Y, R, R, '#000');
    ctx.globalCompositeOperation = 'source-over';
    p.round(X, Y, R, R, null, LINE, 2.6);
    for (const points of [
      [X, Y - R, X, Y + R],
      [X - R, Y + 4, X + R, Y + 4],
    ]) {
      p.line(points, LINE, 9);
      p.line(points, WOOD, 4.6);
    }
    for (const side of [-1, 1]) paintCurtain(p, w, side);
    p.box(X - 116, Y - 86, 232, 8, 4, '#e0b07f', LINE, 2.4);
    for (const side of [-1, 1]) p.round(X + side * 117, Y - 82, 7, 7, BUTTER, LINE, 2.2);
  });
}

function paintCurtain(p: SketchPen, w: Watercolor, side: number): void {
  const at = (dx: number) => X + side * dx;
  const cloth = (c: CanvasRenderingContext2D) => {
    c.moveTo(at(106), Y - 80);
    c.lineTo(at(40), Y - 80);
    c.bezierCurveTo(at(46), Y - 30, at(74), Y + 4, at(92), Y + 18);
    c.bezierCurveTo(at(84), Y + 44, at(82), Y + 62, at(78), Y + 82);
    c.quadraticCurveTo(at(96), Y + 88, at(112), Y + 80);
    c.closePath();
  };
  w.wash(cloth, PINK, '#e98ba0', [X - 116, Y - 80, 232, 166]);
  for (const [dx, dy] of [
    [88, -62],
    [66, -58],
    [94, -30],
    [76, -34],
    [100, 2],
    [96, 48],
    [92, 70],
  ]) {
    p.oval(at(dx), Y + dy, 3, 3, WHITE);
  }
  p.path(cloth, null, LINE, 2.5);
  p.sketch([at(86), Y + 14, at(98), Y + 21, at(110), Y + 17], ROSE, 6);
}

/** Outside: hills and mushroom houses. */
function paintHills(scale: number): Sprite {
  return paintSprite(R * 2, R * 2, scale, (ctx) => {
    ctx.translate(R - X, R - Y);
    const p = new SketchPen(ctx);
    const w = new Watercolor(ctx, 5);
    const hill = (x: number, y: number, rx: number, ry: number, color: string, shade: string) => {
      w.wash((c) => c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), color, shade, [x - rx, y - ry, rx * 2, ry]);
      p.round(x, y, rx, ry, null, LINE, 2);
    };
    hill(X - 34, 226, 70, 40, '#b9c7e6', '#8a94c8');
    hill(X + 44, 232, 76, 40, '#a9d3c3', '#6faf98');
    for (const [x, y, size, cap] of [
      [X - 34, 192, 1, '#f4a7b4'],
      [X + 26, 199, 0.8, '#ffc98f'],
    ] as const) {
      paintHut(p, x, y, size, cap);
    }
    hill(X, 246, 100, 36, SAGE, '#5f9c7a');
  });
}

/** Somebody lives in this mushroom. (x, y) is the middle of the stalk. */
export function paintHut(p: SketchPen, x: number, y: number, size: number, cap: string): void {
  p.resize(x, y, size, () => {
    p.tile(-9, -8, 18, 20, 6, '#fff4e2', LINE, 2);
    p.blob([-17, -6, -9, -22, 9, -22, 17, -6, 0, -3], cap, LINE, 2);
    p.tile(-4, -2, 8, 8, 3, BUTTER, LINE, 1.6);
  });
}

/** Evening turns into night. The moon climbs, gets sleepy and puts its nightcap on: that is the time left. */
export function drawWindow(p: SketchPen, { frame, hills }: WindowArt, progress: number, t: number): void {
  const { ctx } = p;
  ctx.save();
  ctx.beginPath();
  ctx.arc(X, Y, R + 3, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, Y - R, 0, Y + R);
  const night = Math.min(1, progress * 1.5);
  sky.addColorStop(0, `hsl(${lerp(262, 236, night)} 58% ${lerp(80, 60, night)}%)`);
  sky.addColorStop(1, `hsl(${lerp(378, 282, night)} 74% ${lerp(87, 80, night)}%)`);
  p.rect(X - R - 2, Y - R - 2, R * 2 + 4, R * 2 + 4, sky);
  for (let i = 0; i < 7; i++) {
    const [x, y] = [X - 58 + ((i * 47) % 118), Y - 54 + ((i * 29) % 62)];
    const size = Math.max(0, night - 0.1 - i * 0.07) * (4.4 + 1.4 * Math.sin(t * 2.2 + i * 1.7));
    p.twinkle(x, y, size, '#fff8d6');
  }
  p.resize(X - 40 + progress * 76, Y + 32 - Math.sin(progress * 1.5) * 74, 0.42, () => drawMoon(p, progress, t));
  ctx.drawImage(hills, X - R, Y - R, R * 2, R * 2);
  ctx.restore();
  ctx.drawImage(frame, FRAME.x, FRAME.y, FRAME.w, FRAME.h);
}

/** The origin is the middle of the moon, about 100 units wide. `sleepy` is 0 when wide awake. */
export function drawMoon(p: SketchPen, sleepy: number, t: number): void {
  p.round(0, 0, 50, 48, '#ffeeb0', LINE, 2.6);
  p.oval(-24, 22, 7, 5, '#f8d988');
  p.oval(30, -18, 5, 4, '#f8d988');
  for (const side of [-1, 1]) {
    p.oval(side * 27, 12, 8, 5, 'rgba(247,159,174,.6)');
    if (sleepy < 0.45) {
      p.oval(side * 17, 0, 4.6, 6.4, EYE);
      p.oval(side * 17 - 1.4, -2.6, 1.6, 2, WHITE);
    } else if (sleepy < 0.78) {
      p.path((c) => c.ellipse(side * 17, 0, 5.4, 5.6, 0, 0, Math.PI), EYE);
      p.line([side * 17 - 8, 0, side * 17 + 8, 0], EYE, 2.6);
    } else {
      p.arc(side * 17, -2, 6.4, 0.15 * Math.PI, 0.85 * Math.PI, EYE, 2.8);
    }
  }
  if (sleepy > 0.45 && sleepy < 0.78)
    p.oval(0, 16, 4 + Math.sin(t * 1.4) * 1.6, 5 + Math.sin(t * 1.4) * 3, '#c9798a', LINE, 2);
  else p.arc(0, 9, 5, 0.15 * Math.PI, 0.85 * Math.PI, EYE, 2.4);
  if (sleepy < 0.78) return;
  p.blob([-44, -22, -30, -50, 4, -72, 40, -64, 58, -34, 48, -36, 34, -46, 40, -28, 0, -36], '#9db7ee', LINE, 2.6);
  p.sketch([-45, -20, 0, -35, 42, -27], WHITE, 9);
  p.round(57, -29, 8, 8, WHITE, LINE, 2.3);
}
