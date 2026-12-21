import { lerp, TAU } from '../../render/math';
import { Pen, type Paint } from '../../render/pen';
import { INK, PEN_STYLE, WHITE, YELLOW } from './palette';

export class ChibiPen extends Pen {
  constructor(ctx: CanvasRenderingContext2D) {
    super(ctx, PEN_STYLE);
  }

  /** Arm or leg with one bend: start, elbow, end. */
  limb(
    points: readonly [number, number, number, number, number, number],
    width: number,
    color: string,
    line: number,
  ): void {
    this.curve(points, INK, width + line * 2);
    this.curve(points, color, width);
  }

  sparkle(x: number, y: number, r: number, fill: Paint): void {
    if (r <= 0) return;
    this.path((c) => {
      c.moveTo(x, y - r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.quadraticCurveTo(x, y, x, y + r);
      c.quadraticCurveTo(x, y, x - r, y);
      c.quadraticCurveTo(x, y, x, y - r);
      c.closePath();
    }, fill);
  }

  flower(x: number, y: number, r: number, color: string): void {
    for (let i = 0; i < 5; i++) {
      const angle = (i * TAU) / 5 - 1.57;
      this.oval(x + Math.cos(angle) * r, y + Math.sin(angle) * r, r * 0.72, r * 0.72, color);
    }
    this.oval(x, y, r * 0.6, r * 0.6, YELLOW);
  }

  /** Big comic lettering. */
  shout(text: string, x: number, y: number, size: number, fill: Paint, line = size * 0.34, maxWidth?: number): void {
    this.text(text, x, y, size, fill, { stroke: INK, strokeWidth: line, maxWidth, face: 'display' });
  }

  /** Speech balloon centred on (x, y) with its tail pointing at (tx, ty). */
  speech(text: string, x: number, y: number, size: number, tx: number, ty: number, maxWidth: number): void {
    const w = Math.min(this.textWidth(text, size), maxWidth) + size * 1.5;
    const h = size * 1.9;
    const line = Math.max(1.6, size * 0.16);
    this.poly([x - size * 0.6, y, tx, ty, x + size * 0.7, y], WHITE, INK, line);
    this.box(x - w / 2, y - h / 2, w, h, h * 0.45, WHITE, INK, line);
    this.poly([x - size * 0.42, y, lerp(x, tx, 0.84), lerp(y, ty, 0.84), x + size * 0.5, y], WHITE);
    this.text(text, x, y + size * 0.34, size, INK, { maxWidth });
  }
}
