import { paintSprite, type Sprite } from '../../../render/sprite';
import { Brush } from '../brush';
import type { CelPen } from '../pen';
import { gosip } from './gosip';
import { kucing } from './kucing';
import { menantu } from './menantu';
import { naga } from './naga';
import { pocong } from './pocong';
import { rumus } from './rumus';
import { semut } from './semut';
import { SCREEN_HEIGHT, SCREEN_WIDTH, type Show } from './show';

const SHOWS: Readonly<Record<string, Show>> = { rumus, kucing, menantu, naga, pocong, gosip, semut };
const CORNER = 20;

export type ShowPaintings = Readonly<Record<string, readonly Sprite[]>>;

export function paintShows(scale: number): ShowPaintings {
  return Object.fromEntries(
    Object.entries(SHOWS).map(([id, { layers }], seed) => [
      id,
      layers.map(({ width, paint }, i) =>
        paintSprite(width, SCREEN_HEIGHT, scale, (ctx) => paint(new Brush(ctx, 100 + seed * 10 + (i % 3)))),
      ),
    ]),
  );
}

/** A show behind curved glass, with its top left at the origin. `noise` is 1 right after a channel change. */
export function drawTvPicture(
  p: CelPen,
  paintings: ShowPaintings,
  id: string,
  t: number,
  hot: boolean,
  noise = 0,
): void {
  const { ctx } = p;
  ctx.save();
  p.traceBox(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, CORNER);
  ctx.clip();
  SHOWS[id].draw(p, paintings[id], t, hot);
  if (noise > 0.45) drawNoise(p, paintings.semut[0], t);
  for (let y = 0; y < SCREEN_HEIGHT; y += 3) p.rect(0, y, SCREEN_WIDTH, 1, 'rgba(24,18,40,.09)');
  const tube = ctx.createRadialGradient(106, 72, 50, 106, 75, 140);
  tube.addColorStop(0, 'rgba(24,16,40,0)');
  tube.addColorStop(1, 'rgba(24,16,40,.62)');
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, tube);
  p.path((c) => {
    c.moveTo(14, 26);
    c.quadraticCurveTo(18, 8, 44, 7);
    c.lineTo(76, 7);
    c.quadraticCurveTo(34, 18, 17, 52);
    c.closePath();
  }, 'rgba(255,250,235,.17)');
  if (hot) {
    p.box(
      2.5,
      2.5,
      SCREEN_WIDTH - 5,
      SCREEN_HEIGHT - 5,
      CORNER - 2,
      null,
      `rgba(255,214,122,${0.6 + 0.35 * Math.sin(t * 10)})`,
      5,
    );
  }
  ctx.restore();
}

function drawNoise(p: CelPen, snow: Sprite, t: number): void {
  const { ctx } = p;
  const roll = (Math.floor(t * 30) * 47) % SCREEN_HEIGHT;
  ctx.globalAlpha = 0.86;
  ctx.drawImage(snow, 0, roll, SCREEN_WIDTH, SCREEN_HEIGHT);
  ctx.drawImage(snow, 0, roll - SCREEN_HEIGHT, SCREEN_WIDTH, SCREEN_HEIGHT);
  ctx.globalAlpha = 1;
}
