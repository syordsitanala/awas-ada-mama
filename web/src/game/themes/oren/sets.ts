import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { createRng } from '../../engine/rng';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { Cast } from './characters/cat';
import { drawMom } from './characters/mom';
import { defocus, gradeFilm, SoftLayer } from './film';
import { paintTvCorner } from './furniture';
import { FilmPen } from './pen';
import { paintWall } from './room';

/** Where the TV of the "clear" screen stands: the one from the room, a bit smaller. */
export const HOME_TV = { x: 237, y: 164, size: 0.8 } as const;
/** Mama at the end of the street. */
export const FAR = { x: 748, y: 104, w: 212, h: 326, size: 0.84 } as const;
/** The sun, and the point where the street ends. */
const [SUN_X, SUN_Y] = [706, 214];
/** The street lamp of the "over" screen. */
export const LAMP_X = 828;

export interface Sets {
  readonly street: Sprite;
  readonly home: Sprite;
  readonly alley: Sprite;
  readonly mom: Sprite;
  /** Out of focus. */
  readonly blurredMom: Sprite;
}

export function paintSets(scale: number, cast: Cast): Sets {
  const paint = (draw: (ctx: CanvasRenderingContext2D) => void) => paintSprite(STAGE_WIDTH, STAGE_HEIGHT, scale, draw);
  const place = (ctx: CanvasRenderingContext2D, sprite: Sprite) =>
    ctx.drawImage(sprite, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const mom = paintSprite(FAR.w, FAR.h, scale, (ctx) => {
    const p = new FilmPen(ctx);
    p.at(FAR.w / 2 + 6, FAR.h - 14, () => drawMom(p, cast, 'waiting', 1), 0, FAR.size);
  });
  return {
    street: paint((ctx) => {
      place(ctx, defocus(paint(paintStreet), 6 * scale));
      paintLights(ctx);
      gradeFilm(ctx, STAGE_WIDTH, STAGE_HEIGHT, 12);
    }),
    home: paint((ctx) => {
      place(ctx, defocus(paint(paintWall), 5 * scale));
      const p = new FilmPen(ctx);
      p.rect(0, 402, STAGE_WIDTH, 138, '#3a2415');
      p.glow(480, 500, 420, '#ffb060', 0.4);
      p.glow(800, 200, 330, '#ffcf8c', 0.5);
      p.at(HOME_TV.x, HOME_TV.y, () => paintTvCorner(ctx), 0, HOME_TV.size);
      gradeFilm(ctx, STAGE_WIDTH, STAGE_HEIGHT, 13);
    }),
    alley: paint((ctx) => {
      paintAlley(ctx);
      gradeFilm(ctx, STAGE_WIDTH, STAGE_HEIGHT, 14);
    }),
    mom,
    blurredMom: paintSprite(FAR.w, FAR.h, scale, (ctx) => {
      new SoftLayer([0, 0, FAR.w, FAR.h], 4.5).draw(ctx, 1, (small) => small.drawImage(mom, 0, 0, FAR.w, FAR.h));
    }),
  };
}

/** Late afternoon. Everything here ends up out of focus, so big shapes will do. */
function paintStreet(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#1b4650');
  sky.addColorStop(0.5, '#b07a4c');
  sky.addColorStop(1, '#ffd08a');
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, sky);
  p.glow(SUN_X, SUN_Y - 20, 360, '#ffe0a0', 1);
  const road = ctx.createLinearGradient(0, SUN_Y, 0, STAGE_HEIGHT);
  road.addColorStop(0, '#ffc37a');
  road.addColorStop(0.22, '#b5713a');
  road.addColorStop(1, '#1b3238');
  p.poly([0, 420, 612, SUN_Y + 14, 800, SUN_Y + 14, 960, 332, 960, 540, 0, 540], road);
  p.poly([0, 420, 612, SUN_Y + 14, 626, SUN_Y + 14, 240, 540, 0, 540], 'rgba(20,60,68,.5)');
  const rng = createRng(29);
  // Houses on both sides, each smaller than the one before.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const [near, far] = [0.8 ** i, 0.8 ** (i + 1)];
      const reach = side < 0 ? 760 : 330;
      const [x0, x1] = [SUN_X + side * reach * near, SUN_X + side * reach * far];
      const tall = 260 + rng() * 130;
      const warmth = i / 7;
      const wall = ['#15363e', '#1f4a50', '#24474a', '#3a5450', '#6a6350', '#94754f', '#c09058'][i];
      const top = (x: number) => SUN_Y - (tall * Math.abs(x - SUN_X)) / reach;
      const foot = (x: number) => SUN_Y + 14 + (206 * Math.abs(x - SUN_X)) / 760 + (side > 0 ? 14 : 0);
      p.poly([x0, top(x0), x1, top(x1), x1, foot(x1), x0, foot(x0)], wall);
      // A lit shop with an awning.
      const [a, b] = [x0 + (x1 - x0) * 0.16, x0 + (x1 - x0) * 0.84];
      const up = (x: number, h: number) => SUN_Y + 14 - (foot(x) - SUN_Y) * h;
      p.poly([a, up(a, 0.55), b, up(b, 0.55), b, foot(b), a, foot(a)], i % 2 ? '#ffb24d' : '#ffd890');
      const awning = ['#d7342b', '#2f8f86', '#e8892c'][(i + (side > 0 ? 1 : 0)) % 3];
      p.poly([a, up(a, 0.95), b, up(b, 0.95), b, up(b, 0.4), a, up(a, 0.4)], awning);
      if (warmth > 0.5) p.glow(x1, up(x1, 0.2), 40, '#ffdf9a', 0.6);
    }
  }
}

/** Street lamps as discs, bigger the closer they are. */
function paintLights(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  const rng = createRng(31);
  ctx.globalCompositeOperation = 'lighter';
  p.glow(SUN_X, SUN_Y + 10, 400, '#ff8c3a', 0.4);
  for (let i = 0; i < 46; i++) {
    const depth = rng();
    const side = rng() < 0.66 ? -1 : 1;
    const x = SUN_X + side * (36 + depth * (side < 0 ? 660 : 240));
    const y = SUN_Y - 26 - depth * 190 * rng() + depth * 60;
    const color = ['#ffb545', '#ff8a4a', '#ffe2a4', '#5fc4b4'][Math.floor(rng() * 4)];
    p.bokeh(x, y, 6 + depth * 25, color, 0.14 + rng() * 0.26);
  }
  ctx.globalCompositeOperation = 'source-over';
  // Room for the name and the menu.
  const shade = ctx.createLinearGradient(0, 0, 560, 0);
  shade.addColorStop(0, 'rgba(6,20,26,.72)');
  shade.addColorStop(0.7, 'rgba(6,20,26,.4)');
  shade.addColorStop(1, 'rgba(6,20,26,0)');
  p.rect(0, 0, 560, STAGE_HEIGHT, shade);
}

/** One lamp, one culprit. */
function paintAlley(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  const wall = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
  wall.addColorStop(0, '#0a1f26');
  wall.addColorStop(0.8, '#17383f');
  wall.addColorStop(0.82, '#0d2329');
  wall.addColorStop(1, '#07161a');
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, wall);
  const rng = createRng(37);
  for (let row = 0; row < 18; row++) {
    for (let i = -1; i < 17; i++) {
      const [x, y] = [i * 62 + (row % 2) * 31, row * 24];
      p.box(x + 1.5, y + 1.5, 59, 21, 2, rng() < 0.5 ? 'rgba(110,170,166,.07)' : 'rgba(110,170,166,.12)');
    }
  }
  p.glow(120, 330, 330, '#e0392c', 0.55);
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(0, 0, 0, 520);
  beam.addColorStop(0, 'rgba(255,226,160,.62)');
  beam.addColorStop(1, 'rgba(255,214,140,.1)');
  p.poly([LAMP_X - 16, -10, LAMP_X + 16, -10, LAMP_X + 156, 520, LAMP_X - 156, 520], beam);
  p.at(LAMP_X, 506, () => p.glow(0, 0, 170, '#ffdc9a', 0.8), 0, 1, 0.2);
  p.glow(LAMP_X, 6, 90, '#fff2cc', 0.9);
  ctx.globalCompositeOperation = 'source-over';
}
