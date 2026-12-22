import { createRng } from '../../engine/rng';
import { withAlpha } from '../../render/math';
import type { Box } from './parts';
import { DARK, LIGHT, paintFolds, spot, type Fold } from './soft';

export interface Cloth {
  readonly box: Box;
  readonly shape: (ctx: CanvasRenderingContext2D) => void;
  readonly color: string;
  readonly folds?: readonly Fold[];
  /** Printed or sewn on, below the folds. */
  readonly pattern?: (ctx: CanvasRenderingContext2D) => void;
  /** How coarse the weave is, from 0 to 1. */
  readonly weave?: number;
}

/** Fabric for a puppet: weave, pattern, folds, and light from the upper left. */
export function paintCloth(ctx: CanvasRenderingContext2D, cloth: Cloth, seed: number): void {
  const { box, shape, color, folds = [], pattern, weave = 0.5 } = cloth;
  const [x, y, w, h] = box;
  const rng = createRng(seed);
  ctx.save();
  ctx.beginPath();
  shape(ctx);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  pattern?.(ctx);
  // Threads.
  ctx.lineCap = 'butt';
  for (const [tone, alpha] of [
    ['#ffffff', 0.16],
    ['#000000', 0.2],
  ] as const) {
    ctx.strokeStyle = withAlpha(tone, alpha * weave);
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let i = 0; i < w * h * 0.13; i++) {
      const [px, py, reach] = [x + rng() * w, y + rng() * h, 1.2 + rng() * 2.6];
      ctx.moveTo(px, py);
      if (i % 2) ctx.lineTo(px + reach, py + 0.2);
      else ctx.lineTo(px + 0.2, py + reach);
    }
    ctx.stroke();
  }
  paintFolds(ctx, folds);
  spot(ctx, x + w * 0.34, y + h * 0.26, w * 0.52, h * 0.5, LIGHT, 0.2);
  spot(ctx, x + w * 1.02, y + h * 0.7, w * 0.4, h * 0.8, DARK, 0.42);
  spot(ctx, x + w * 0.5, y + h * 1.08, w * 0.8, h * 0.3, DARK, 0.4);
  // The top runs into whatever it is sewn to.
  const edge = ctx.createLinearGradient(0, y + h * 0.2, 0, y + h);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.beginPath();
  shape(ctx);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

/** A seam: a row of short stitches. */
export function paintStitches(
  ctx: CanvasRenderingContext2D,
  trace: (c: CanvasRenderingContext2D) => void,
  color: string,
) {
  ctx.save();
  ctx.setLineDash([2.6, 1.8]);
  ctx.lineCap = 'butt';
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = color;
  ctx.beginPath();
  trace(ctx);
  ctx.stroke();
  ctx.restore();
}
