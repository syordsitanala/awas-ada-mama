import { Pen, type Paint } from '../../render/pen';
import type { Shape } from './brush';
import { LINE, PEN_STYLE } from './palette';

/** Characters are cels: flat colour, one shadow shape, a thin brown line. */
export class CelPen extends Pen {
  constructor(ctx: CanvasRenderingContext2D) {
    super(ctx, PEN_STYLE);
  }

  cel(shape: Shape, fill: Paint, shade?: Paint, shadow?: Shape, line = 1.8): void {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
    if (shade && shadow) {
      ctx.clip();
      ctx.beginPath();
      shadow(ctx);
      ctx.fillStyle = shade;
      ctx.fill();
    }
    ctx.restore();
    if (line > 0) this.path(shape, null, LINE, line);
  }

  /** Arm or leg with one bend. The shadow runs along its lower edge. */
  limb(
    points: readonly [number, number, number, number, number, number],
    width: number,
    fill: string,
    shade: string,
    line = 1.8,
  ): void {
    const [x0, y0, cx, cy, x1, y1] = points;
    const drop = width * 0.27;
    this.curve(points, LINE, width + line * 2);
    this.curve(points, shade, width);
    this.curve([x0, y0 - drop, cx, cy - drop, x1, y1 - drop * 0.6], fill, width * 0.62);
  }
}
