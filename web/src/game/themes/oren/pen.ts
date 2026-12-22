import { Pen } from '../../render/pen';
import { TAU, withAlpha } from '../../render/math';
import { INK, PEN_STYLE, SUBTITLE } from './palette';

/** Light, glass and film titles. Nothing in this theme has an outline. */
export class FilmPen extends Pen {
  constructor(ctx: CanvasRenderingContext2D) {
    super(ctx, PEN_STYLE);
  }

  /** Light that fades towards the edge. */
  glow(x: number, y: number, r: number, hex: string, alpha: number): void {
    const { ctx } = this;
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, withAlpha(hex, alpha));
    light.addColorStop(0.4, withAlpha(hex, alpha * 0.45));
    light.addColorStop(1, withAlpha(hex, 0));
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** A light out of focus: an even disc with a brighter rim. */
  bokeh(x: number, y: number, r: number, hex: string, alpha: number): void {
    const { ctx } = this;
    ctx.fillStyle = withAlpha(hex, alpha * 0.62);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = withAlpha(hex, alpha * 0.5);
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.stroke();
  }

  /** Yellow words in a black bar, as on every rented video. (x, y) is on the baseline. */
  subtitle(text: string, x: number, y: number, size: number, maxWidth: number): void {
    const w = Math.min(maxWidth, this.textWidth(text, size));
    this.box(x - w / 2 - size * 0.55, y - size * 1.05, w + size * 1.1, size * 1.5, size * 0.22, 'rgba(6,16,20,.8)');
    this.text(text, x, y, size, SUBTITLE, { maxWidth });
  }

  /** A line under the breath. */
  mutter(text: string, x: number, y: number, size: number, color: string): void {
    this.text(text, x, y, size, color, { stroke: 'rgba(8,24,29,.85)', strokeWidth: size * 0.34 });
  }

  /** Fat letters that want to be a poster. */
  shout(text: string, x: number, y: number, size: number, color: string, maxWidth?: number): void {
    this.text(text, x, y + size * 0.07, size, INK, {
      ...{ face: 'display', stroke: INK, strokeWidth: size * 0.34, maxWidth },
    });
    this.text(text, x, y, size, color, { face: 'display', maxWidth });
  }
}
