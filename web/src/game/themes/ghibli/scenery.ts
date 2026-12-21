import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { paintSprite, type Sprite } from '../../render/sprite';
import { Brush, type Box } from './brush';
import { drawMom } from './characters/mom';
import { MOM_POSES } from './characters/momPoses';
import { paintFair } from './fair';
import { DOORWAY, paintHouseFront, paintSmallHouse } from './house';
import { Wind } from './motion';
import {
  NIGHT_CLOUD,
  paintBananaLeaf,
  paintCloud,
  paintFoliage,
  paintPalm,
  paintRiceFields,
  paintRidge,
  type CloudTones,
} from './nature';
import { AMBER, CREAM } from './palette';
import { CelPen } from './pen';
import { drawWheel } from './wheel';

const W = STAGE_WIDTH;
const H = STAGE_HEIGHT;
const HORIZON = 352;
/** Where the wheel stands at the fair on the title. */
export const TITLE_WHEEL = { x: 700, y: 204, r: 132 } as const;
export const TITLE_HOUSE = { x: 566, y: 470 } as const;
/** Big pictures are soft, so they do not need every pixel of a dense screen. */
const SHARPEST = 1.5;

/** Backgrounds of the menu and the results. */
export interface Scenery {
  readonly eveningSky: Sprite;
  readonly fields: Sprite;
  readonly stars: Sprite;
  readonly rainyNight: Sprite;
  readonly silhouette: Sprite;
}

export function paintScenery(stageScale: number): Scenery {
  const scale = Math.min(stageScale, SHARPEST);
  const paint = (seed: number, draw: (b: Brush) => void) =>
    paintSprite(W, H, scale, (ctx) => draw(new Brush(ctx, seed)));
  return {
    eveningSky: paint(51, paintEveningSky),
    fields: paint(52, paintFields),
    stars: paint(53, paintStars),
    rainyNight: paint(54, paintRainyNight),
    silhouette: paintSprite(DOORWAY.w, DOORWAY.h, scale, paintSilhouette),
  };
}

function paintSky(b: Brush, stops: readonly string[], bottom: number, tones: readonly string[]): void {
  const fade = b.ctx.createLinearGradient(0, 0, 0, bottom);
  stops.forEach((color, i) => fade.addColorStop(i / (stops.length - 1), color));
  b.ctx.fillStyle = fade;
  b.ctx.fillRect(0, 0, W, H);
  const band: Box = [0, 0, W, bottom];
  b.scumble(band, tones, { count: 190, length: 170, width: 13, sway: 0.16, alpha: 0.26 });
}

function sprinkleStars(b: Brush, count: number, bottom: number): void {
  for (let i = 0; i < count; i++) {
    const size = b.rng() < 0.12 ? b.between(1.2, 2) : b.between(0.5, 1.1);
    b.dab(
      b.between(0, W),
      b.between(4, bottom),
      size,
      size,
      b.pick(['#f4f0da', '#cfe0ea', '#ffe3b0']),
      b.between(0.35, 1),
    );
  }
}

function paintEveningSky(b: Brush): void {
  paintSky(b, ['#121938', '#1b2c5a', '#2f5680', '#8fa898'], HORIZON + 8, ['#1a2654', '#28467a', '#3c6a8c', '#17204a']);
  sprinkleStars(b, 170, 230);
  b.glow(516, 74, 200, '#cfe0d8', 0.5);
  b.dab(516, 74, 24, 24, '#f6f0d8');
  b.dab(508, 68, 5, 4, '#dcd6bb', 0.8);
  b.dab(523, 82, 7, 5, '#dcd6bb', 0.8);
  const far: CloudTones = { shade: '#34527a', body: '#486c8e', light: '#7391a0', rim: '#c4c8ae' };
  paintCloud(b, 520, HORIZON, 330, 104, far, -1);
  paintCloud(b, 868, HORIZON + 2, 360, 196, NIGHT_CLOUD, -1);
  paintCloud(b, 120, HORIZON + 4, 400, 150, NIGHT_CLOUD, 1);
  for (const [x, y, length] of [
    [556, 94, 150],
    [470, 104, 110],
    [820, 70, 170],
    [250, 60, 140],
  ]) {
    b.stroke(x, y, length, 9, -0.03, '#3d587f', 0.5, 3);
    b.stroke(x + 14, y - 3, length * 0.6, 4, -0.03, '#7f9cab', 0.5, 2);
  }
  b.glow(TITLE_WHEEL.x, HORIZON, 260, AMBER, 0.45);
}

function paintFields(b: Brush): void {
  const { ctx } = b;
  const size = [W, H, HORIZON] as const;
  paintRidge(b, size, [350, 344, 330, 296, 268, 264, 292, 322, 338, 344, 348, 346], '#456789', [
    '#4e7391',
    '#3e5d80',
    '#5f869d',
  ]);
  b.scumble([0, 326, W, 26], ['#7d9fa4', '#93afa9'], { count: 60, length: 130, width: 7, sway: 0.05, alpha: 0.26 });
  paintRidge(b, size, [336, 340, 334, 342, 338, 332, 338, 340, 336, 326, 318, 312], '#2b4a5a', [
    '#33566a',
    '#264252',
    '#3b6268',
  ]);
  for (let i = 0; i < 46; i++) {
    const x = b.between(-10, W);
    paintFoliage(
      b,
      x,
      HORIZON - b.between(-3, 9),
      b.between(10, 24),
      b.between(7, 15),
      ['#1f3a44', '#2f5550', '#41695a'],
      4,
    );
  }
  ctx.save();
  ctx.translate(TITLE_WHEEL.x, HORIZON + 7);
  ctx.scale(2.5, 2.5);
  paintFair(b);
  ctx.restore();
  paintRiceFields(b, [0, HORIZON + 6, W, H - HORIZON], ['#54798a', '#1f3a55'], ['#3f6652', '#7fa75c'], '#c3d3c0');
  // The lights of the fair lie on the water.
  for (let i = 0; i < 90; i++) {
    const near = b.rng();
    b.stroke(
      TITLE_WHEEL.x + b.between(-1, 1) * (90 + near * 60),
      HORIZON + 12 + near * 96,
      b.between(10, 38),
      2.4,
      0,
      b.pick([AMBER, CREAM, '#d98f4a']),
      0.5 * (1 - near * 0.75),
    );
  }
  paintPalm(b, 872, 468, 214, 26, ['#1d3440', '#2d4f4c', '#5b8163']);
  paintPalm(b, 930, 500, 172, -14, ['#1a2f3b', '#27474a', '#4c7360']);
  paintFoliage(b, 474, 464, 34, 24, ['#1a3236', '#2d5045', '#4d7348', '#86a95e'], 6, -1);
  paintFoliage(b, 662, 470, 30, 20, ['#1a3236', '#2d5045', '#4d7348', '#86a95e'], 6, -1);
  ctx.save();
  ctx.translate(TITLE_HOUSE.x, TITLE_HOUSE.y);
  paintSmallHouse(b);
  ctx.restore();
  for (const [x, y, rx] of [
    [30, 536, 150],
    [330, 552, 130],
    [600, 556, 160],
    [880, 540, 150],
  ]) {
    paintFoliage(b, x, y, rx, 34, ['#13262c', '#23433a', '#3f6440', '#7fa35a'], 9, x < 480 ? 1 : -1);
  }
  const leaf = ['#1c3b38', '#33604a', '#7fa862'];
  paintBananaLeaf(b, 952, 548, 190, -2.5, 34, leaf);
  paintBananaLeaf(b, 958, 552, 170, -2.05, 32, leaf);
  paintBananaLeaf(b, 962, 550, 150, -2.9, 28, leaf);
}

/** High above the clouds. */
function paintStars(b: Brush): void {
  paintSky(b, ['#0f1531', '#17244f', '#28497a', '#5b86a0'], H, ['#141d45', '#1d3264', '#2b4f80', '#111838']);
  // The milky way.
  for (let i = 0; i < 260; i++) {
    const along = b.rng();
    const across = (b.rng() + b.rng() + b.rng() - 1.5) * 90;
    const x = 60 + along * 900 - across * 0.5;
    const y = 330 - along * 330 + across;
    b.dab(x, y, b.between(8, 30), b.between(5, 14), b.pick(['#3f669a', '#5a83ab', '#7d8fb8', '#33548a']), 0.1, -0.35);
  }
  sprinkleStars(b, 420, 430);
  for (let i = 0; i < 9; i++) {
    const x = b.between(20, W - 20);
    const y = b.between(16, 330);
    b.glow(x, y, 16, '#dfeaf2', 0.6);
    new CelPen(b.ctx).star(x, y, b.between(4, 7), '#fbf6e2', null, 0, 0, 4, 0.22);
  }
  const lit: CloudTones = { shade: '#2f4a78', body: '#4a7196', light: '#7fa3b4', rim: '#b4cbc6' };
  for (const [x, y, w, h] of [
    [90, 520, 330, 130],
    [430, 530, 300, 78],
    [700, 524, 300, 96],
    [930, 520, 300, 150],
  ]) {
    paintCloud(b, x, y, w, h, lit, x < 600 ? 1 : -1);
  }
  for (let i = 0; i < 80; i++) {
    const y = b.between(500, H + 6);
    b.dab(b.between(0, W), y, b.between(26, 60), b.between(8, 18), y > 522 ? '#6f97a8' : '#557d9c', 0.6);
  }
}

function paintRainyNight(b: Brush): void {
  const { ctx } = b;
  paintSky(b, ['#10162d', '#1b2a48', '#314f63', '#5b7678'], HORIZON + 30, ['#162040', '#253c58', '#3a5a68', '#121a36']);
  const rain: CloudTones = { shade: '#1a2540', body: '#263a55', light: '#39536a', rim: '#4d6a7a' };
  paintCloud(b, 420, 210, 420, 120, rain, 1);
  paintCloud(b, 800, 170, 460, 130, rain, 1);
  const size = [W, H, HORIZON] as const;
  paintRidge(b, size, [350, 346, 340, 330, 322, 326, 334, 338, 330, 322], '#27405a', ['#2d4a62', '#213650', '#34546a']);
  for (let i = 0; i < 34; i++) {
    paintFoliage(
      b,
      b.between(300, W),
      HORIZON - b.between(-4, 8),
      b.between(12, 24),
      b.between(7, 14),
      ['#16262f', '#20383d', '#2b4a48'],
      4,
    );
  }
  drawWheel(new CelPen(ctx), 832, 252, 98, 0.24, 0);
  ctx.save();
  ctx.translate(832, HORIZON + 6);
  ctx.scale(2.2, 2.2);
  paintFair(b, false);
  ctx.restore();
  paintRiceFields(b, [0, HORIZON + 6, W, H - HORIZON], ['#33505f', '#162a40'], ['#29463f', '#46663f'], '#8fa8aa');
  paintPalm(b, 690, 452, 190, 30, ['#14232c', '#1d3438', '#304f4a']);
  paintHouseFront(b);
  // The light falls out onto the wet yard.
  const yard = ctx.createLinearGradient(0, 488, 0, H);
  yard.addColorStop(0, 'rgba(255,190,96,.5)');
  yard.addColorStop(1, 'rgba(255,190,96,.06)');
  ctx.fillStyle = yard;
  ctx.beginPath();
  ctx.moveTo(84, 490);
  ctx.lineTo(220, 490);
  ctx.lineTo(300, H);
  ctx.lineTo(24, H);
  ctx.fill();
  paintFoliage(b, 336, 500, 46, 44, ['#13262c', '#20403a', '#35563c', '#5f7f4c'], 8, -1);
  paintFoliage(b, 10, 536, 60, 26, ['#13262c', '#20403a', '#35563c', '#5f7f4c'], 8, 1);
  paintFoliage(b, 900, 548, 130, 34, ['#101f26', '#1b3633', '#2c4a38', '#4b6b46'], 9, -1);
}

/** Mama, seen against the light. */
function paintSilhouette(ctx: CanvasRenderingContext2D): void {
  const p = new CelPen(ctx);
  const pose = { ...MOM_POSES.suspicious, tilt: 0.02, lean: 2, rightX: 31, rightY: -118 };
  p.at(DOORWAY.w / 2, DOORWAY.h - 4, () => drawMom(p, pose, 0, 0, new Wind()));
  ctx.globalCompositeOperation = 'source-atop';
  p.rect(0, 0, DOORWAY.w, DOORWAY.h, 'rgba(40,20,30,.9)');
}
