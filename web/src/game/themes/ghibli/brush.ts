import { createRng } from '../../engine/rng';
import { lerp, TAU } from '../../render/math';

type Ctx = CanvasRenderingContext2D;
export type Shape = (ctx: Ctx) => void;
export type Box = readonly [x: number, y: number, w: number, h: number];

/** Blend of two #rrggbb colours. */
export function mix(from: string, to: string, t: number): string {
  const channel = (at: number) =>
    Math.round(lerp(parseInt(from.slice(at, at + 2), 16), parseInt(to.slice(at, at + 2), 16), t))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

export interface Strokes {
  readonly count: number;
  readonly length: number;
  readonly width: number;
  readonly angle?: number;
  /** How far strokes may turn away from `angle`. */
  readonly sway?: number;
  readonly alpha?: number;
}

/**
 * Thick poster colour on paper. Only for sprites: a painting takes thousands of strokes. The same seed always paints
 * the same picture.
 */
export class Brush {
  readonly ctx: Ctx;
  readonly rng: () => number;

  constructor(ctx: Ctx, seed: number) {
    this.ctx = ctx;
    this.rng = createRng(seed);
  }

  between(min: number, max: number): number {
    return min + this.rng() * (max - min);
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.rng() * items.length)];
  }

  /** One flat stroke. Its bristles start and end raggedly. */
  stroke(x: number, y: number, length: number, width: number, angle: number, color: string, alpha = 1, bend = 0): void {
    const { ctx, rng } = this;
    const bristles = Math.max(2, Math.round(width / 1.7));
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let i = 0; i < bristles; i++) {
      const across = (i / (bristles - 1) - 0.5) * width;
      const from = -length * (0.5 - rng() * 0.16);
      const to = length * (0.5 - rng() * 0.3);
      const middle = across + bend;
      ctx.globalAlpha = alpha * (0.5 + rng() * 0.5);
      ctx.lineWidth = (width / bristles) * (1.1 + rng() * 0.8);
      ctx.beginPath();
      ctx.moveTo(x + cos * from - sin * across, y + sin * from + cos * across);
      ctx.quadraticCurveTo(
        x - sin * middle,
        y + cos * middle,
        x + cos * to - sin * across,
        y + sin * to + cos * across,
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** Loose strokes in nearby tones, spread over a box. */
  scumble([x, y, w, h]: Box, tones: readonly string[], strokes: Strokes): void {
    const { count, length, width, angle = 0, sway = 0.3, alpha = 0.6 } = strokes;
    for (let i = 0; i < count; i++) {
      this.stroke(
        this.between(x, x + w),
        this.between(y, y + h),
        length * this.between(0.6, 1.3),
        width * this.between(0.6, 1.3),
        angle + (this.rng() - 0.5) * sway,
        this.pick(tones),
        alpha,
      );
    }
  }

  /** Blocks in a shape, then works over it with strokes that stay inside. */
  area(shape: Shape, base: string | CanvasGradient, box: Box, tones: readonly string[], strokes: Strokes): void {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.fillStyle = base;
    ctx.fill();
    ctx.clip();
    this.scumble(box, tones, strokes);
    ctx.restore();
  }

  /** A spot of colour with an uneven edge. */
  dab(x: number, y: number, rx: number, ry: number, color: string, alpha = 1, rotation = 0): void {
    const { ctx, rng } = this;
    const corners = 9;
    const points: [number, number][] = [];
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    for (let i = 0; i < corners; i++) {
      const reach = 0.86 + rng() * 0.28;
      const px = Math.cos((i * TAU) / corners) * rx * reach;
      const py = Math.sin((i * TAU) / corners) * ry * reach;
      points.push([x + px * cos - py * sin, y + px * sin + py * cos]);
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i <= corners; i++) {
      const [ax, ay] = points[i % corners];
      const [bx, by] = points[(i + 1) % corners];
      if (i === 0) ctx.moveTo((ax + bx) / 2, (ay + by) / 2);
      else ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** Light or haze that fades out from a point. */
  glow(x: number, y: number, r: number, color: string, alpha: number, mode: GlobalCompositeOperation = 'screen'): void {
    paintGlow(this.ctx, x, y, r, color, alpha, mode);
  }
}

export function paintGlow(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  mode: GlobalCompositeOperation = 'screen',
): void {
  const fade = ctx.createRadialGradient(x, y, 0, x, y, r);
  const at = (a: number) =>
    color +
    Math.round(a * 255)
      .toString(16)
      .padStart(2, '0');
  fade.addColorStop(0, at(alpha));
  fade.addColorStop(0.35, at(alpha * 0.52));
  fade.addColorStop(0.7, at(alpha * 0.14));
  fade.addColorStop(1, at(0));
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.fillStyle = fade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
