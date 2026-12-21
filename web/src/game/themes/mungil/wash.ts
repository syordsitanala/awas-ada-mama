import { createRng } from '../../engine/rng';
import { withAlpha } from '../../render/math';

type Shape = (ctx: CanvasRenderingContext2D) => void;
type Box = readonly [x: number, y: number, w: number, h: number];

/** Watercolour. Slow to paint, so only for sprites. */
export class Watercolor {
  readonly ctx: CanvasRenderingContext2D;
  private readonly rng: () => number;

  constructor(ctx: CanvasRenderingContext2D, seed: number) {
    this.ctx = ctx;
    this.rng = createRng(seed);
  }

  /** Uneven inside, and darker at the edge where the paint dried. `box` is where the shape is. */
  wash(shape: Shape, color: string | CanvasGradient, shade: string, [x, y, w, h]: Box, strength = 1): void {
    const { ctx, rng } = this;
    const size = Math.max(16, Math.min(w, h, 260) * 0.6);
    const pools = Math.min(26, Math.ceil((w * h) / (size * size)) + 4);
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < pools; i++) {
      const [cx, cy, r] = [x + rng() * w, y + rng() * h, size * (0.5 + rng() * 0.8)];
      const tone = i % 2 ? '#ffffff' : shade;
      const pool = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
      pool.addColorStop(0, withAlpha(tone, 0.2 * strength));
      pool.addColorStop(0.7, withAlpha(tone, 0.15 * strength));
      pool.addColorStop(1, withAlpha(tone, 0));
      ctx.fillStyle = pool;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    ctx.beginPath();
    shape(ctx);
    ctx.lineJoin = 'round';
    for (const [width, alpha] of [
      [18, 0.12],
      [6, 0.3],
    ]) {
      ctx.strokeStyle = withAlpha(shade, alpha * strength);
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The tooth of the paper. */
  grain([x, y, w, h]: Box, color: string, alpha: number): void {
    const { ctx, rng } = this;
    for (let i = 0; i < (w * h) / 130; i++) {
      ctx.fillStyle = withAlpha(i % 2 ? color : '#ffffff', alpha * rng());
      ctx.fillRect(x + rng() * w, y + rng() * h, 1 + rng() * 2, 1 + rng());
    }
  }

  /** Loose crayon strokes, for example for wood or grass. */
  crayon([x, y, w, h]: Box, color: string, count: number, length: number, angle = 0, alpha = 0.3): void {
    const { ctx, rng } = this;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const [cx, cy] = [x + rng() * w, y + rng() * h];
      const reach = (length * (0.5 + rng())) / 2;
      const tilt = angle + (rng() - 0.5) * 0.14;
      ctx.strokeStyle = withAlpha(color, alpha * (0.5 + rng() * 0.5));
      ctx.lineWidth = 1.2 + rng() * 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(tilt) * reach, cy - Math.sin(tilt) * reach);
      ctx.lineTo(cx + Math.cos(tilt) * reach, cy + Math.sin(tilt) * reach);
      ctx.stroke();
    }
  }
}
