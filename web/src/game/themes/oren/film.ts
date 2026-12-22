import { createRng } from '../../engine/rng';
import { TAU, withAlpha } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { Box } from './parts';

/** Two small canvases: one to paint on and one to blur with. */
function createLayers(w: number, h: number): readonly CanvasRenderingContext2D[] {
  return [0, 1].flatMap(() => {
    const ctx = paintSprite(w, h, 1, () => {}).getContext('2d');
    if (ctx) ctx.imageSmoothingQuality = 'high';
    return ctx ?? [];
  });
}

/** Three copies along one line. Each adds a third of the light, so soft edges come out right too. */
function smear(ctx: CanvasRenderingContext2D, from: Sprite, dx: number, dy: number): void {
  ctx.clearRect(0, 0, from.width, from.height);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 1 / 3;
  for (const i of [-1, 0, 1]) ctx.drawImage(from, dx * i, dy * i);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function soften([layer, spare]: readonly CanvasRenderingContext2D[]): void {
  for (const by of [1.2, 0.8]) {
    smear(spare, layer.canvas, by, 0);
    smear(layer, spare.canvas, 0, by);
  }
}

/** A whole picture, out of focus. Safari has no canvas filters, so this blurs a small copy and blows it up again. */
export function defocus(source: Sprite, blur: number): Sprite {
  const { width: w, height: h } = source;
  const layers = createLayers(w / blur, h / blur);
  const [small] = layers;
  small.drawImage(source, 0, 0, small.canvas.width, small.canvas.height);
  return paintSprite(w, h, 1, (ctx) => {
    ctx.imageSmoothingQuality = 'high';
    // The blur thins out at the borders, so the small copy lies under it.
    ctx.drawImage(small.canvas, 0, 0, w, h);
    soften(layers);
    ctx.drawImage(small.canvas, 0, 0, w, h);
  });
}

/** The same for a figure without a background, which may move. `box` is what it may cover. */
export class SoftLayer {
  private readonly box: Box;
  private readonly blur: number;
  private readonly layers: readonly CanvasRenderingContext2D[];

  constructor(box: Box, blur: number) {
    this.box = box;
    this.blur = blur;
    this.layers = createLayers(box[2] / blur, box[3] / blur);
  }

  draw(target: CanvasRenderingContext2D, alpha: number, paint: (ctx: CanvasRenderingContext2D) => void): void {
    const [x, y, w, h] = this.box;
    const [small] = this.layers;
    small.clearRect(0, 0, w, h);
    small.save();
    small.scale(1 / this.blur, 1 / this.blur);
    small.translate(-x, -y);
    paint(small);
    small.restore();
    soften(this.layers);
    target.globalAlpha = alpha;
    target.drawImage(small.canvas, x, y, small.canvas.width * this.blur, small.canvas.height * this.blur);
    target.globalAlpha = 1;
  }
}

/** Dark corners and film grain, the last layer of every background. */
export function gradeFilm(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const corners = ctx.createRadialGradient(w / 2, h * 0.46, h * 0.42, w / 2, h * 0.5, w * 0.64);
  corners.addColorStop(0, 'rgba(6,18,24,0)');
  corners.addColorStop(0.6, 'rgba(6,18,24,.24)');
  corners.addColorStop(1, 'rgba(4,12,18,.72)');
  ctx.fillStyle = corners;
  ctx.fillRect(0, 0, w, h);
  const rng = createRng(seed);
  for (const color of ['rgba(255,240,214,.07)', 'rgba(0,10,16,.1)']) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 9000; i++) ctx.rect(rng() * w, rng() * h, 1, 1);
    ctx.fill();
  }
}

/** Boards with grain along their length. */
export function paintWood(
  ctx: CanvasRenderingContext2D,
  [x, y, w, h]: Box,
  light: string,
  dark: string,
  seed: number,
  upright = false,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const base = upright ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
  base.addColorStop(0, light);
  base.addColorStop(1, dark);
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rng = createRng(seed);
  const [length, breadth] = upright ? [h, w] : [w, h];
  for (let i = 0; i < breadth * 1.1; i++) {
    const across = rng() * breadth;
    const from = rng() * length - length * 0.2;
    const to = from + length * (0.2 + rng() * 0.6);
    const bend = (rng() - 0.5) * 5;
    ctx.strokeStyle = i % 3 ? withAlpha('#1a0c04', 0.05 + rng() * 0.13) : withAlpha('#ffe2b8', 0.05 + rng() * 0.09);
    ctx.lineWidth = 0.4 + rng() * 1.1;
    ctx.beginPath();
    if (upright) {
      ctx.moveTo(x + across, y + from);
      ctx.quadraticCurveTo(x + across + bend, y + (from + to) / 2, x + across, y + to);
    } else {
      ctx.moveTo(x + from, y + across);
      ctx.quadraticCurveTo(x + (from + to) / 2, y + across + bend, x + to, y + across);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Four parallel lines. Nobody saw who did it. */
export function paintClaws(ctx: CanvasRenderingContext2D, x: number, y: number, length: number, color: string): void {
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    const reach = length * (1 - Math.abs(i - 1.4) * 0.16);
    const left = x + i * length * 0.15;
    ctx.beginPath();
    ctx.moveTo(left, y + Math.abs(i - 1.4) * 4);
    ctx.quadraticCurveTo(left - length * 0.03, y + reach * 0.5, left - length * 0.16, y + reach);
    ctx.quadraticCurveTo(left + length * 0.03, y + reach * 0.5, left + 1.8, y + Math.abs(i - 1.4) * 4);
    ctx.fill();
  }
}

export function paintPaw(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.3, size * 0.62, size * 0.5, 0, 0, TAU);
  for (const [dx, dy] of [
    [-0.72, -0.16],
    [-0.27, -0.6],
    [0.27, -0.6],
    [0.72, -0.16],
  ]) {
    ctx.moveTo(x + dx * size, y + dy * size);
    ctx.ellipse(x + dx * size, y + dy * size, size * 0.22, size * 0.28, 0, 0, TAU);
  }
  ctx.fill();
}
