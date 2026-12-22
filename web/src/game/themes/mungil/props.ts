import { ROOM_TEXT } from '../../content/room';
import { mod } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { SCREEN } from './furniture';
import { APRICOT, BUTTER, EYE, LINE, MINT, PINK, ROSE, SAGE, SKY, WHITE, WOOD, WOOD_SHADE } from './palette';
import { SketchPen } from './pen';
import { scatter } from '../../render/scatter';
import { drawTvPicture } from './tv';
import { Watercolor } from './wash';

export interface TvSet {
  readonly channelId: string;
  /** Position in the lineup. Turns the dial. */
  readonly channel: number;
  readonly hot: boolean;
  /** 1 right after a channel change, then fades. */
  readonly noise: number;
}

/** The parts of the TV that move: picture, knobs, face, and the sprout that catches the signal. */
export function drawTvSet(p: SketchPen, t: number, { channelId, channel, hot, noise }: TvSet): void {
  drawSprout(p, Math.sin(t * (hot ? 14 : 1.8)) * (hot ? 0.16 : 0.06));
  p.at(SCREEN.x, SCREEN.y, () => drawTvPicture(p, channelId, t, hot, noise));
  for (const [y, color, turn] of [
    [196, BUTTER, (channel - 2) * 0.55],
    [230, SKY, 0.4],
  ] as const) {
    p.round(863, y, 12, 12, color, LINE, 2.4);
    p.line([863, y, 863 + Math.sin(turn) * 8, y - Math.cos(turn) * 8], LINE, 2.8);
  }
  for (const x of [711, 743]) {
    if (hot) p.arc(x, 339, 4, Math.PI * 1.1, Math.PI * 1.9, EYE, 2.4);
    else p.oval(x, 337, 2.6, t % 4.3 < 0.12 ? 0.8 : 3.4, EYE);
    p.oval(x < 727 ? x - 9 : x + 9, 341, 5, 2.8, 'rgba(255,255,255,.55)');
  }
  p.arc(727, 337, 4.6, Math.PI * 0.15, Math.PI * 0.85, EYE, 2.2);
}

function drawSprout(p: SketchPen, sway: number): void {
  p.at(
    743,
    145,
    () => {
      p.sketch([0, 0, 1, -14, 0, -30], LINE, 6.4);
      p.sketch([0, 0, 1, -14, 0, -30], SAGE, 2.6);
      for (const side of [-1, 1]) {
        const leaf = [0, -28, side * 12, -46, side * 34, -46, side * 24, -30];
        p.blob(leaf, side < 0 ? SAGE : '#a9d8b8', LINE, 2.4);
        p.sketch([side * 5, -31, side * 24, -41], '#5f9c7a', 1.7);
      }
    },
    sway,
  );
}

const LAMP = { x: 800, y: 140, w: 160, h: 274 } as const;

/** A mushroom that glows. */
export function paintLamp(scale: number): Sprite {
  return paintSprite(LAMP.w, LAMP.h, scale, (ctx) => {
    ctx.translate(-LAMP.x, -LAMP.y);
    const p = new SketchPen(ctx);
    const w = new Watercolor(ctx, 13);
    const glow = ctx.createRadialGradient(924, 262, 10, 924, 262, 120);
    glow.addColorStop(0, 'rgba(255,226,140,.75)');
    glow.addColorStop(0.5, 'rgba(255,230,160,.28)');
    glow.addColorStop(1, 'rgba(255,235,180,0)');
    p.rect(800, 140, 160, 262, glow);
    p.round(924, 404, 26, 7, 'rgba(91,70,80,.16)', null);
    p.blob([915, 270, 933, 270, 935, 340, 942, 402, 906, 402, 913, 340], '#fff6e6', LINE, 2.5);
    const cap = (c: CanvasRenderingContext2D) => {
      c.moveTo(886, 272);
      c.bezierCurveTo(884, 226, 906, 208, 925, 208);
      c.bezierCurveTo(946, 208, 966, 228, 964, 272);
      c.quadraticCurveTo(925, 284, 886, 272);
      c.closePath();
    };
    w.wash(cap, '#ffc58f', '#ee8f5e', [886, 208, 78, 70], 0.8);
    p.path(cap, null, LINE, 2.6);
    for (const [x, y, r] of [
      [908, 240, 7],
      [932, 226, 6],
      [946, 254, 8],
      [920, 262, 4.6],
    ]) {
      p.round(x, y, r, r * 0.88, '#fff4d6', null);
    }
  });
}

export function drawLamp(p: SketchPen, lamp: Sprite): void {
  p.ctx.drawImage(lamp, LAMP.x, LAMP.y, LAMP.w, LAMP.h);
}

const TABLE = { x: 350, y: 352, w: 240, h: 118 } as const;

/** Homework, a mug and a plate of klepon. The open book is where the kid should be looking. */
export function paintTable(scale: number): Sprite {
  return paintSprite(TABLE.w, TABLE.h, scale, (ctx) => {
    ctx.translate(-TABLE.x, -TABLE.y);
    const p = new SketchPen(ctx);
    const w = new Watercolor(ctx, 11);
    for (const x of [380, 540]) p.tile(x, 424, 20, 42, 8, WOOD_SHADE, LINE, 2.5);
    const top = (c: CanvasRenderingContext2D) => {
      c.moveTo(398, 392);
      c.lineTo(542, 392);
      c.quadraticCurveTo(552, 392, 560, 399);
      c.lineTo(582, 420);
      c.lineTo(358, 420);
      c.lineTo(380, 399);
      c.quadraticCurveTo(388, 392, 398, 392);
      c.closePath();
    };
    w.wash(top, '#f6d8b2', '#cf9a68', [358, 392, 224, 28]);
    p.path(top, null, LINE, 2.5);
    p.tile(354, 417, 232, 15, 7.5, WOOD, LINE, 2.5);
    p.poly([410, 397, 458, 398, 456, 416, 400, 415], WHITE, LINE, 1.9);
    p.poly([458, 398, 506, 397, 516, 415, 456, 416], WHITE, LINE, 1.9);
    for (const y of [402, 406.5, 411]) p.sketch([416 - (y - 402) * 0.4, y, 432, y + 0.6, 450, y], '#a8c4e2', 1.6);
    p.text(ROOM_TEXT.book, 485, 412.5, 14, '#c93f58');
    paintKlepon(p);
    p.arc(560, 398, 6, -1.4, 1.4, LINE, 6);
    p.arc(560, 398, 6, -1.4, 1.4, APRICOT, 2.4);
    p.tile(536, 384, 25, 28, 7, APRICOT, LINE, 2.3);
    p.round(548.5, 386, 11, 3.4, '#b9785a', LINE, 1.8);
    p.heart(548.5, 400, 4.6, WHITE);
  });
}

/** Green rice balls in grated coconut. */
function paintKlepon(p: SketchPen): void {
  p.round(384, 410, 21, 5.6, WHITE, LINE, 2);
  for (const [x, y] of [
    [376, 405],
    [392, 405],
    [384, 398],
  ]) {
    p.round(x, y, 8, 7.4, SAGE, LINE, 2);
    for (const [dx, dy] of [
      [-3, -3],
      [2, -4],
      [4, 0],
      [-1, 1],
    ]) {
      p.line([x + dx - 1.4, y + dy, x + dx + 1.4, y + dy - 1], WHITE, 1.6);
    }
  }
}

export function drawTable(p: SketchPen, table: Sprite, t: number): void {
  p.ctx.drawImage(table, TABLE.x, TABLE.y, TABLE.w, TABLE.h);
  for (let i = 0; i < 2; i++) {
    const life = mod(t * 0.4 + i / 2, 1);
    const [x, y] = [544 + i * 9, 380 - life * 16];
    const sway = Math.sin(t * 2 + i * 2) * 2;
    const steam = [x, y, x + 4 + sway, y - 8, x - 3 + sway, y - 16, x + 2 + sway * 2, y - 24];
    p.sketch(steam, `rgba(255,255,255,${0.9 * Math.sin(life * Math.PI)})`, 3.4);
  }
}

const PARTY = [ROSE, BUTTER, MINT, SKY, PINK, APRICOT];

/** Adegan Seru does not fit in one TV: paper stars fly into the room. `amount` goes from 0 to 1. */
export function drawParty(p: SketchPen, t: number, amount: number): void {
  for (let i = 0; i < Math.round(18 * amount); i++) {
    const [delay, far] = scatter(i);
    const life = mod(t * 0.45 + delay, 1);
    const high = mod(i * 0.41, 1);
    const x = 690 - life * (120 + far * 270);
    const y = 236 - Math.sin(life * 2.2) * (40 + high * 150) + life * life * 200;
    const size = (7 + (i % 3) * 2.4) * Math.min(1, life * 6, (1 - life) * 4);
    const color = PARTY[i % PARTY.length];
    if (i % 3 === 2) p.at(x, y, () => p.tile(-size, -size * 0.6, size * 2, size * 1.2, 2, color, LINE, 1.8), t * 5 + i);
    else p.star(x, y, size * 1.3, color, LINE, 1.8, t * 3 + i);
  }
}
