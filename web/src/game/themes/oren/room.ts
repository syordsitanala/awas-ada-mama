import { ROOM_TEXT } from '../../content/room';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { createRng } from '../../engine/rng';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { Troupe } from './characters/cat';
import { drawHead, HEAD_REST } from './characters/cat';
import { paintDoorway } from './door';
import { defocus, gradeFilm, paintWood } from './film';
import { paintBackpack, paintTvCorner, paintWardrobe } from './furniture';
import { drawPart } from './parts';
import { FilmPen } from './pen';
import { DARK, spot } from './soft';
import { paintWindow } from './window';

const FLOOR = 402;
const WAINSCOT = 268;

/** The whole room, from the back wall to the furniture. Far things are a little out of focus. */
export function paintRoom(scale: number, cast: Troupe): Sprite {
  const back = paintSprite(STAGE_WIDTH, STAGE_HEIGHT, scale, (ctx) => {
    paintWall(ctx);
    paintTiles(ctx);
  });
  return paintSprite(STAGE_WIDTH, STAGE_HEIGHT, scale, (ctx) => {
    ctx.drawImage(defocus(back, 1.6 * scale), 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    paintWindow(ctx);
    paintPortrait(ctx, cast);
    paintDoorway(ctx);
    paintCalendar(ctx);
    paintWardrobe(ctx, cast);
    paintBackpack(ctx);
    paintTvCorner(ctx);
    spot(ctx, 472, 474, 170, 22, DARK, 0.75);
    gradeFilm(ctx, STAGE_WIDTH, STAGE_HEIGHT, 7);
  });
}

/** Two colours of paint, glossy at the bottom, as in every old house. */
export function paintWall(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  const top = ctx.createLinearGradient(0, 0, 0, WAINSCOT);
  top.addColorStop(0, '#2f6263');
  top.addColorStop(1, '#5d9489');
  p.rect(0, 0, STAGE_WIDTH, WAINSCOT, top);
  const bottom = ctx.createLinearGradient(0, WAINSCOT, 0, FLOOR);
  bottom.addColorStop(0, '#24585a');
  bottom.addColorStop(1, '#143a40');
  p.rect(0, WAINSCOT, STAGE_WIDTH, FLOOR - WAINSCOT, bottom);
  p.rect(0, WAINSCOT - 3, STAGE_WIDTH, 6, '#d9a24f');
  p.rect(0, WAINSCOT + 3, STAGE_WIDTH, 2, 'rgba(0,0,0,.3)');
  // Old plaster.
  const rng = createRng(3);
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = [rng() * STAGE_WIDTH, rng() * WAINSCOT, 20 + rng() * 60];
    spot(ctx, x, y, r, r * 0.6, i % 2 ? '190,226,208' : '10,40,44', 0.07);
  }
  // A lamp somewhere above.
  p.glow(400, 60, 430, '#ffc98a', 0.55);
  p.glow(480, 330, 190, '#ffd9a0', 0.16);
  paintWood(ctx, [0, FLOOR - 11, STAGE_WIDTH, 12], '#7c4d28', '#3c2110', 5);
}

/** Old cement tiles, in perspective. */
function paintTiles(ctx: CanvasRenderingContext2D): void {
  const rows = [402, 416, 435, 461, 496, 548];
  const center = STAGE_WIDTH / 2;
  /** Every edge runs to a point far above the wall. */
  const at = (column: number, y: number) => center + column * 62 * ((y - 210) / 192);
  for (let row = 0; row < rows.length - 1; row++) {
    const [y0, y1] = [rows[row], rows[row + 1]];
    for (let column = -9; column < 9; column++) {
      const point = (u: number, v: number): [number, number] => {
        const y = y0 + (y1 - y0) * v;
        return [at(column + u, y), y];
      };
      const shape = (color: string, points: readonly (readonly [number, number])[]) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (const [u, v] of points) ctx.lineTo(...point(u, v));
        ctx.fill();
      };
      const odd = (row + column) % 2 !== 0;
      shape(odd ? '#b2603a' : '#d8b98a', [
        [0.02, 0.03],
        [0.98, 0.03],
        [0.98, 0.97],
        [0.02, 0.97],
      ]);
      shape(odd ? '#e6cda0' : '#2f6263', [
        [0.5, 0.1],
        [0.62, 0.38],
        [0.9, 0.5],
        [0.62, 0.62],
        [0.5, 0.9],
        [0.38, 0.62],
        [0.1, 0.5],
        [0.38, 0.38],
      ]);
      shape(odd ? '#2f6263' : '#e08a4a', [
        [0.5, 0.36],
        [0.64, 0.5],
        [0.5, 0.64],
        [0.36, 0.5],
      ]);
    }
  }
  const shade = ctx.createLinearGradient(0, FLOOR, 0, STAGE_HEIGHT);
  shade.addColorStop(0, 'rgba(8,28,34,.62)');
  shade.addColorStop(0.4, 'rgba(8,28,34,.4)');
  shade.addColorStop(1, 'rgba(8,28,34,.8)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, FLOOR, STAGE_WIDTH, STAGE_HEIGHT - FLOOR);
}

/** Mama, Papa and me. Everybody was told to smile. */
function paintPortrait(ctx: CanvasRenderingContext2D, cast: Troupe): void {
  const p = new FilmPen(ctx);
  const [x, y, w, h] = [474, 66, 106, 88];
  spot(ctx, x + w / 2 + 5, y + h / 2 + 9, w * 0.76, h * 0.8, DARK, 0.5);
  paintWood(ctx, [x - 7, y - 7, w + 14, h + 14], '#f0c768', '#9a6820', 8);
  p.rect(x - 2, y - 2, w + 4, h + 4, '#5c3a10');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const studio = ctx.createRadialGradient(x + w / 2, y + 30, 6, x + w / 2, y + 40, 80);
  studio.addColorStop(0, '#9fc6dc');
  studio.addColorStop(1, '#2d5a86');
  p.rect(x, y, w, h, studio);
  const sit = (dx: number, dy: number, size: number, body: () => void, options: Parameters<typeof drawHead>[3]) =>
    p.at(
      x + dx,
      y + dy,
      () => {
        p.at(0, 42, body);
        drawHead(ctx, cast, { ...HEAD_REST, open: 0.7 }, options);
      },
      0,
      size,
    );
  sit(28, 36, 0.34, () => drawPart(ctx, cast.uniform), {
    wig: cast.bald,
    over: () => drawPart(ctx, cast.moustache),
  });
  sit(78, 38, 0.34, () => drawPart(ctx, cast.gown), { wig: cast.curlers });
  sit(53, 62, 0.27, () => drawPart(ctx, cast.shirt), { wig: cast.bowlCut });
  p.poly([x, y, x + 34, y, x + 6, y + h, x, y + h], 'rgba(255,255,255,.12)');
  ctx.restore();
}

function paintCalendar(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  const { day, date, note } = ROOM_TEXT.calendar;
  spot(ctx, 636, 100, 32, 40, DARK, 0.4);
  p.at(
    632,
    94,
    () => {
      p.rect(-18, -29, 36, 55, '#fff6e2');
      p.rect(-18, -29, 36, 13, '#d7342b');
      p.text(day, 0, -19, 8.6, '#fff6e2', { maxWidth: 31 });
      p.text(date, 0, 8, 25, '#a5301f', { maxWidth: 31 });
      p.text(note, 0, 20, 7.6, '#33251c', { maxWidth: 32 });
    },
    0.03,
  );
}
