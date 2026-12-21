import { INK } from '../palette';
import type { ChibiPen } from '../pen';
import { drawHead, type HeadOptions } from './head';

export interface BustOptions extends HeadOptions {
  readonly behind?: (r: number) => void;
  /** Drawn on the clothes, below the head. */
  readonly clothes?: (r: number) => void;
}

/** Head and shoulders, for people on TV. */
export function drawBust(
  p: ChibiPen,
  x: number,
  y: number,
  r: number,
  color: string,
  t: number,
  options: BustOptions,
): void {
  p.at(x, y, () => {
    options.behind?.(r);
    p.path(
      (c) => {
        c.moveTo(-r * 0.5, r * 0.78);
        c.quadraticCurveTo(-r * 1.02, r * 1.1, -r, r * 2.4);
        c.lineTo(r, r * 2.4);
        c.quadraticCurveTo(r * 1.02, r * 1.1, r * 0.5, r * 0.78);
        c.closePath();
      },
      color,
      INK,
      Math.max(1.5, r * 0.07),
    );
    options.clothes?.(r);
    drawHead(p, r, t, options);
  });
}
