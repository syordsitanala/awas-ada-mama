import { createRng } from '../../engine/rng';

export type Strand = readonly [number, number, number, number, number, number, number, number];

export interface Hair {
  /** Root, two bends and tip. `u` runs across the wig from 0 to 1, `loose` is -1 to 1. */
  readonly strand: (u: number, loose: number) => Strand;
  readonly count: number;
  readonly dark: string;
  /** Usually a gradient with a bright band: that is what makes hair shine. */
  readonly shine: string | CanvasGradient;
  readonly width?: number;
}

/** Combs a wig strand by strand. Slow, so only for sprites. */
export function paintHair(ctx: CanvasRenderingContext2D, hair: Hair, seed: number): void {
  const { strand, count, dark, shine, width = 1 } = hair;
  const rng = createRng(seed);
  ctx.lineCap = 'round';
  for (const [color, alpha, thick, share] of [
    [dark, 1, 1.5, 0.5],
    [shine, 0.55, 0.8, 0.8],
    [dark, 0.6, 0.6, 0.5],
    [shine, 0.95, 0.4, 1],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = thick * width;
    ctx.beginPath();
    for (let i = 0; i < count * share; i++) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = strand(rng(), rng() * 2 - 1);
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Colours by height, from top to bottom. */
export function shineBetween(
  ctx: CanvasRenderingContext2D,
  top: number,
  bottom: number,
  stops: readonly (readonly [number, string])[],
): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}
