import { ROOM_TEXT } from '../../content/room';
import { clamp, withAlpha } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { paintWood } from './film';
import { SCREEN } from './furniture';
import { FUR, RED } from './palette';
import { FilmPen } from './pen';
import { DARK, LIGHT, spot } from './soft';
import { drawTvPicture, type Broadcast } from './tv';

export interface TvSet {
  readonly channelId: string;
  /** Position in the lineup. */
  readonly channel: number;
  readonly hot: boolean;
  /** 1 right after a channel change, then fades. */
  readonly noise: number;
}

/** The parts of the TV that move: aerial, picture, channel number and knobs. */
export function drawTvSet(
  p: FilmPen,
  broadcast: Broadcast,
  { channelId, channel, hot, noise }: TvSet,
  t: number,
): void {
  p.at(742, 138, () => drawAerial(p), Math.sin(t * (hot ? 17 : 1.3)) * (hot ? 0.09 : 0.025) + noise * 0.08);
  p.at(SCREEN.x, SCREEN.y, () => drawTvPicture(p, broadcast, channelId, t, hot, noise));
  p.text(String(channel + 1), 863.5, 174.5, 23, '#ff5a3c');
  p.glow(863.5, 166, 20, '#ff5a3c', 0.4);
  for (const [y, turn] of [
    [204, (channel - 2) * 0.55],
    [232, 0.5],
  ]) {
    p.oval(863.5, y + 1.6, 11.6, 11.6, '#07090b');
    p.oval(863.5, y, 10.6, 10.6, '#8b969c');
    p.oval(863, y - 0.8, 8.6, 8.6, '#3a434a');
    p.line([863.5, y, 863.5 + Math.sin(turn) * 8, y - Math.cos(turn) * 8], '#f2f5f3', 2.2);
  }
  p.oval(863.5, 331, 2.8, 2.8, Math.sin(t * 3) > -0.6 ? '#ff4636' : '#5a1711');
}

/** Bought to catch five channels. Catches one, and ants. */
function drawAerial(p: FilmPen): void {
  p.line([0, 0, 0, -76], '#1d2429', 5);
  p.line([-0.8, 0, -0.8, -76], '#b9c6c9', 2);
  p.line([-52, -66, 52, -72], '#1d2429', 4.4);
  p.line([-52, -66.8, 52, -72.8], '#d5dfdf', 1.8);
  for (let i = 0; i < 6; i++) {
    const [x, half] = [-46 + i * 18, 11 - i * 1.1];
    const y = -66.4 - i * 1.04;
    p.line([x, y - half, x, y + half], '#1d2429', 3.6);
    p.line([x - 0.6, y - half, x - 0.6, y + half], '#c3cfd0', 1.5);
  }
}

const TABLE = { x: 340, y: 380, w: 262, h: 92 } as const;

/** Low table with homework, and with something better than homework. */
export function paintTable(scale: number): Sprite {
  return paintSprite(TABLE.w, TABLE.h, scale, (ctx) => {
    ctx.translate(-TABLE.x, -TABLE.y);
    const p = new FilmPen(ctx);
    for (const x of [364, 560]) paintWood(ctx, [x, 428, 16, 40], '#8c552a', '#3f210d', x, true);
    ctx.save();
    p.poly([372, 393, 570, 393, 588, 424, 354, 424], '#a86a34');
    ctx.clip();
    paintWood(ctx, [350, 392, 242, 34], '#c98a4c', '#96602e', 21);
    spot(ctx, 470, 398, 92, 16, DARK, 0.5);
    spot(ctx, 552, 404, 60, 18, LIGHT, 0.14);
    ctx.restore();
    paintWood(ctx, [354, 424, 234, 9], '#8f5a2c', '#54300f', 22);
    p.rect(354, 424, 234, 1.4, 'rgba(255,226,176,.55)');
    paintHomework(p);
    paintFish(p);
  });
}

function paintHomework(p: FilmPen): void {
  p.poly([420, 401, 512, 401, 518, 421, 412, 421], 'rgba(0,0,0,.35)');
  p.poly([420, 398, 464, 400, 463, 419, 411, 418], '#fff8e6');
  p.poly([466, 400, 510, 398, 518, 418, 465, 419], '#f3e8cc');
  p.line([465, 400, 464, 419], 'rgba(90,60,30,.55)', 1.6);
  for (let i = 0; i < 4; i++) {
    const y = 403 + i * 3.8;
    p.line([420 - i * 1.8, y, 456, y + 0.8], '#8fb4cc', 0.9);
    p.line([474, y + 0.8, 508 + i * 1.6, y], '#8fb4cc', 0.9);
  }
  p.text(ROOM_TEXT.book, 492, 413, 11, RED);
}

/** Salted fish. Dinner was an hour ago. */
function paintFish(p: FilmPen): void {
  p.oval(388, 412, 22, 7, 'rgba(0,0,0,.35)');
  p.oval(386, 409, 22, 7, '#dfe9e4');
  p.oval(386, 408.4, 16, 4.6, '#b9cbc4');
  p.path((c) => {
    c.moveTo(370, 406);
    c.bezierCurveTo(376, 397, 390, 398, 397, 405);
    c.lineTo(406, 399);
    c.lineTo(404, 410);
    c.lineTo(396, 407);
    c.bezierCurveTo(388, 412, 376, 411, 370, 406);
  }, '#a87a4a');
  p.line([378, 405, 395, 405.6], '#6b4320', 1);
  p.oval(375, 404.2, 1.3, 1.3, '#1c120a');
}

export function drawTable(p: FilmPen, table: Sprite): void {
  p.ctx.drawImage(table, TABLE.x, TABLE.y, TABLE.w, TABLE.h);
}

/** The TV colours the wall and the floor around it. */
export function drawTvLight(p: FilmPen, tint: string, power: number): void {
  const light = p.ctx.createRadialGradient(742, 244, 120, 742, 252, 440);
  light.addColorStop(0, withAlpha(tint, 0));
  light.addColorStop(0.16, withAlpha(tint, 0.42 * power));
  light.addColorStop(0.45, withAlpha(tint, 0.2 * power));
  light.addColorStop(1, withAlpha(tint, 0));
  p.ctx.globalCompositeOperation = 'screen';
  p.rect(300, 0, 660, 540, light);
  p.ctx.globalCompositeOperation = 'source-over';
}

/** Black bars. This is cinema now. */
export function drawBars(p: FilmPen, size: number): void {
  if (size <= 0) return;
  p.rect(0, 0, 960, size, '#04090b');
  p.rect(0, 540 - size, 960, size, '#04090b');
}

/** An arm that grows from `x` for `length`, striped, with the paw at the end. For meters. */
export function drawFurBar(p: FilmPen, x: number, y: number, length: number, thick: number): void {
  if (length < 2) return;
  const { ctx } = p;
  ctx.save();
  p.traceBox(x, y - thick / 2, Math.max(length, thick), thick, thick / 2);
  ctx.clip();
  const coat = ctx.createLinearGradient(0, y - thick / 2, 0, y + thick / 2);
  coat.addColorStop(0, '#ffc27a');
  coat.addColorStop(0.4, FUR);
  coat.addColorStop(1, '#a8541c');
  p.rect(x, y - thick / 2, Math.max(length, thick), thick, coat);
  for (let dx = 8; dx < length - thick * 0.6; dx += 12) {
    p.line([x + dx, y - thick, x + dx + 3, y, x + dx, y + thick], 'rgba(110,44,12,.62)', clamp(thick * 0.24, 2, 5));
  }
  ctx.restore();
}
