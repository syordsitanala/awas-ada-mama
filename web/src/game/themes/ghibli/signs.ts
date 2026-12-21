import { TAU } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { Brush } from './brush';
import { AMBER, LINE, RED } from './palette';
import { CelPen } from './pen';

/** Room around each board for its shadow. */
const MARGIN = 6;
export const LANTERN = { w: 52, h: 64 } as const;
export const WHEEL_MARK = 18;

/** Every wooden board and lantern of the HUD, painted once. */
export interface Signs {
  readonly clock: Sprite;
  readonly score: Sprite;
  readonly meter: Sprite;
  readonly combo: Sprite;
  readonly channel: Sprite;
  readonly lantern: Sprite;
  readonly darkLantern: Sprite;
  readonly wheel: Sprite;
}

export function paintSigns(scale: number): Signs {
  return {
    clock: paintSign(scale, 156, 60, 3),
    score: paintSign(scale, 168, 42, 5),
    meter: paintSign(scale, 240, 44, 7),
    combo: paintSign(scale, 240, 46, 9),
    channel: paintSign(scale, 312, 50, 13),
    lantern: paintLantern(scale, true),
    darkLantern: paintLantern(scale, false),
    wheel: paintSprite(WHEEL_MARK, WHEEL_MARK, scale, paintWheelMark),
  };
}

export function drawSign(p: CelPen, sign: Sprite, x: number, y: number, w: number, h: number): void {
  p.ctx.drawImage(sign, x - MARGIN, y - MARGIN, w + MARGIN * 2, h + MARGIN * 2);
}

function paintWheelMark(ctx: CanvasRenderingContext2D): void {
  const p = new CelPen(ctx);
  const middle = WHEEL_MARK / 2;
  p.oval(middle, middle, 7.4, 7.4, '#3a2620', '#ffe2a0', 1.6);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 4 + 0.2;
    const [dx, dy] = [Math.cos(angle) * 7, Math.sin(angle) * 7];
    p.line([middle - dx, middle - dy, middle + dx, middle + dy], '#ffe2a0', 1);
  }
  p.oval(middle, middle, 2.2, 2.2, AMBER);
}

/** A board with worn corners and a thin painted border, like the ones above the stalls of a fair. */
function paintSign(scale: number, w: number, h: number, seed: number): Sprite {
  return paintSprite(w + MARGIN * 2, h + MARGIN * 2, scale, (ctx) => {
    const b = new Brush(ctx, seed);
    const p = new CelPen(ctx);
    const shape = (c: CanvasRenderingContext2D) => {
      c.moveTo(8, 1);
      c.quadraticCurveTo(w / 2, -1.5, w - 9, 1);
      c.quadraticCurveTo(w, 0, w, 9);
      c.quadraticCurveTo(w + 1.5, h / 2, w - 1, h - 8);
      c.quadraticCurveTo(w - 1, h, w - 10, h);
      c.quadraticCurveTo(w / 2, h + 1.5, 9, h - 1);
      c.quadraticCurveTo(0, h, 1, h - 9);
      c.quadraticCurveTo(-1.5, h / 2, 0, 8);
      c.quadraticCurveTo(0, 0, 8, 1);
      c.closePath();
    };
    ctx.translate(MARGIN, MARGIN + 4);
    p.path(shape, 'rgba(16,10,22,.5)');
    ctx.translate(0, -4);
    b.area(shape, '#5d3d2c', [0, 0, w, h], ['#6d4932', '#4b2f25', '#7a5238', '#54362a'], {
      count: Math.round((w * h) / 170),
      length: 90,
      width: 4,
      sway: 0.04,
      alpha: 0.5,
    });
    p.box(4.5, 4.5, w - 9, h - 9, 6, null, 'rgba(242,176,74,.5)', 1.3);
    p.path(shape, null, '#2a1a1b', 2.4);
    p.curve([9, 2.4, w / 2, 0.4, w - 9, 2.4], 'rgba(255,224,164,.4)', 1.2);
  });
}

/** A paper lantern in the shape of a heart. The string holds it at the middle of its top edge. */
function paintLantern(scale: number, lit: boolean): Sprite {
  return paintSprite(LANTERN.w, LANTERN.h, scale, (ctx) => {
    const p = new CelPen(ctx);
    const x = LANTERN.w / 2;
    const y = 31;
    p.line([x, 0, x, 18], '#2a1a1b', 1.6);
    if (lit) {
      const halo = ctx.createRadialGradient(x, y, 4, x, y, 26);
      halo.addColorStop(0, 'rgba(255,150,80,.75)');
      halo.addColorStop(1, 'rgba(255,130,70,0)');
      p.rect(0, 0, LANTERN.w, LANTERN.h, halo);
    }
    p.line([x, 42, x, 56], lit ? AMBER : '#5b5068', 2.4);
    p.line([x - 2.6, 50, x - 3.4, 57], lit ? AMBER : '#5b5068', 1.4);
    p.line([x + 2.6, 50, x + 3.4, 57], lit ? AMBER : '#5b5068', 1.4);
    let paper: CanvasGradient | string = '#3b3552';
    if (lit) {
      paper = ctx.createRadialGradient(x, y + 1, 1, x, y, 18);
      paper.addColorStop(0, '#ffe2a0');
      paper.addColorStop(0.36, '#f08a4c');
      paper.addColorStop(0.8, '#c9402f');
      paper.addColorStop(1, RED);
    }
    p.heart(x, y, 14.5, paper, '#2a1a1b', 2.2);
    ctx.save();
    ctx.clip();
    for (const side of [-1, -0.45, 0.45, 1]) {
      p.curve([x, y - 12, x + side * 15, y, x, y + 14], lit ? 'rgba(120,30,30,.55)' : 'rgba(20,18,40,.6)', 1.1);
    }
    ctx.restore();
    p.path((c) => c.ellipse(x, 19, 5, 2.6, 0, 0, TAU), lit ? '#8a5f40' : '#4a3c42', LINE, 1.2);
  });
}
