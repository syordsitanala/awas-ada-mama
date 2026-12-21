import { createRng } from '../../engine/rng';
import { lerp, mod } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { Brush, paintGlow } from './brush';
import { paintFair } from './fair';
import { NIGHT_CLOUD, paintCloud, paintFoliage, paintPalm, paintRiceFields, paintRidge } from './nature';
import { AMBER, CREAM } from './palette';
import type { CelPen } from './pen';
import { drawWheel } from './wheel';

/** The opening in the wall. Everything below uses its top left as the origin. */
export const WINDOW = { x: 300, y: 88, w: 268, h: 196 } as const;

const HORIZON = 138;
const FAIR_X = 46;
const WHEEL_RADIUS = 23;
/** Bulbs strung between the poles of the fair. */
const BULBS = createBulbs();

export interface WindowView {
  readonly sky: Sprite;
  readonly land: Sprite;
}

export function paintWindowView(scale: number): WindowView {
  const { w, h } = WINDOW;
  return {
    sky: paintSprite(w, h, scale, (ctx) => paintSky(new Brush(ctx, 11), w)),
    land: paintSprite(w, h, scale, (ctx) => paintLand(new Brush(ctx, 23), w, h)),
  };
}

function paintSky(b: Brush, w: number): void {
  const { ctx } = b;
  const fade = ctx.createLinearGradient(0, 0, 0, HORIZON + 6);
  fade.addColorStop(0, '#141b3b');
  fade.addColorStop(0.45, '#20335c');
  fade.addColorStop(0.78, '#3a627c');
  fade.addColorStop(1, '#7d9c97');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, HORIZON + 40);
  b.scumble([0, 0, w, 60], ['#1b2750', '#18204a', '#263c68'], {
    count: 46,
    length: 70,
    width: 8,
    sway: 0.2,
    alpha: 0.35,
  });
  b.scumble([0, 60, w, 70], ['#2d4a70', '#426a82', '#355a78'], {
    count: 46,
    length: 80,
    width: 7,
    sway: 0.12,
    alpha: 0.3,
  });
  for (let i = 0; i < 34; i++) b.dab(b.between(0, w), b.between(2, 62), 0.7, 0.7, '#dfe9e2', b.between(0.3, 0.95));
  paintCloud(b, 196, 136, 176, 74, NIGHT_CLOUD, -1);
  paintCloud(b, 74, 133, 96, 34, { ...NIGHT_CLOUD, light: '#7d8f98', rim: '#c9b48f' }, -1);
  for (const [x, y, length] of [
    [70, 52, 90],
    [96, 57, 60],
    [214, 34, 70],
  ]) {
    b.stroke(x, y, length, 5, -0.03, '#3d587f', 0.5, 2);
    b.stroke(x + 8, y - 2, length * 0.6, 2.4, -0.03, '#6f8fa3', 0.45, 1);
  }
  b.glow(FAIR_X + 8, HORIZON, 86, AMBER, 0.5);
}

function paintLand(b: Brush, w: number, h: number): void {
  const { ctx } = b;
  // A sleeping volcano, then nearer and darker hills.
  paintRidge(b, [w, h, HORIZON], [137, 133, 127, 112, 94, 92, 108, 122, 130, 134], '#46688a', [
    '#4e7391',
    '#3e5d80',
    '#5c829a',
  ]);
  ctx.save();
  ctx.globalAlpha = 0.6;
  b.scumble([0, 122, w, 14], ['#7d9fa4', '#93afa9'], { count: 26, length: 60, width: 4, sway: 0.05, alpha: 0.3 });
  ctx.restore();
  paintRidge(b, [w, h, HORIZON], [131, 134, 130, 135, 131, 126, 130, 124, 128, 122], '#2b4a5a', [
    '#33566a',
    '#264252',
    '#3b6268',
  ]);
  for (let i = 0; i < 26; i++) {
    const x = b.between(-4, w);
    paintFoliage(
      b,
      x,
      HORIZON - b.between(-1, 5),
      b.between(5, 10),
      b.between(3, 7),
      ['#1f3a44', '#2f5550', '#41695a'],
      2,
    );
  }
  ctx.save();
  ctx.translate(FAIR_X, HORIZON + 4);
  paintFair(b);
  ctx.restore();
  paintRiceFields(b, [0, HORIZON + 3, w, h - HORIZON], ['#4c727c', '#23405a'], ['#3f6652', '#6f9a58'], '#b9cdbb');
  // The fair is reflected in the wet fields.
  for (let i = 0; i < 36; i++) {
    const near = b.rng();
    b.stroke(
      FAIR_X + b.between(-34, 44),
      HORIZON + 5 + near * 40,
      b.between(4, 16),
      1.3,
      0,
      b.pick([AMBER, CREAM, '#d98f4a']),
      0.55 * (1 - near * 0.7),
    );
  }
  paintPalm(b, 232, 170, 84, 12, ['#1d3440', '#2d4f4c', '#5b8163']);
  paintPalm(b, 256, 178, 66, -8, ['#1a2f3b', '#27474a', '#4c7360']);
  paintFoliage(b, 250, 190, 48, 20, ['#172c31', '#27493c', '#456b43', '#7fa35a'], 4, -1);
  paintFoliage(b, 6, 196, 40, 17, ['#172c31', '#2a4a38', '#4f7544', '#8fae62'], 4, 1);
}

function createBulbs(): readonly (readonly [number, number, number])[] {
  const rng = createRng(5);
  const poles = [4, 34, 60, 92, 116];
  const bulbs: [number, number, number][] = [];
  for (let i = 0; i < poles.length - 1; i++) {
    for (let k = 0; k <= 7; k++) {
      const t = k / 7;
      bulbs.push([lerp(poles[i], poles[i + 1], t), HORIZON - 17 + Math.sin(Math.PI * t) * 7, rng()]);
    }
  }
  return bulbs;
}

/** Where the wheel is between take-off (0) and landing (1). */
export function wheelPosition(progress: number): readonly [x: number, y: number] {
  return [lerp(FAIR_X, 214, progress), 119 - Math.sin(Math.PI * progress) ** 0.8 * 82];
}

export function drawWindowView(p: CelPen, view: WindowView, progress: number, t: number, wind: number): void {
  const { ctx } = p;
  const { x, y, w, h } = WINDOW;
  const [wheelX, wheelY] = wheelPosition(progress);
  const aloft = Math.sin(Math.PI * progress);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);
  ctx.drawImage(view.sky, 0, 0, w, h);
  const hover = Math.sin(t * 0.8) * 1.6 * aloft;
  paintGlow(ctx, wheelX, wheelY + hover, WHEEL_RADIUS * 2.5, '#ffca70', 0.55);
  drawWheel(p, wheelX, wheelY + hover, WHEEL_RADIUS, t * 0.22);
  ctx.drawImage(view.land, 0, 0, w, h);
  for (const [bx, by, phase] of BULBS) {
    const shine = 0.65 + 0.35 * Math.sin(t * 2.2 + phase * 40);
    p.oval(bx, by, 0.9, 0.9, `rgba(255,226,150,${shine})`);
  }
  drawDrizzle(p, t, wind);
  ctx.restore();
}

function drawDrizzle(p: CelPen, t: number, wind: number): void {
  const { ctx } = p;
  const { w, h } = WINDOW;
  const slant = -4 - wind * 12;
  ctx.strokeStyle = 'rgba(196,220,224,.26)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const fall = mod(t * (1.5 + (i % 5) * 0.16) + i * 0.381, 1);
    const x = mod(i * 47.3 + fall * slant * 6, w + 30) - 10;
    const y = fall * (h + 30) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x + slant * 0.6, y + 11);
  }
  ctx.stroke();
}
