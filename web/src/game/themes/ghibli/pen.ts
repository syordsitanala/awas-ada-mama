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
}
