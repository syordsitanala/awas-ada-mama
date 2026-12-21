import { TAU } from './math';

export type Paint = string | CanvasGradient;

export interface Typeface {
  readonly weight: number;
  readonly family: string;
}

export interface PenStyle {
  readonly lineWidth: number;
  readonly body: Typeface;
  readonly display: Typeface;
}

export interface TextOptions {
  readonly align?: CanvasTextAlign;
  readonly stroke?: string;
  readonly strokeWidth?: number;
  readonly maxWidth?: number;
  readonly face?: 'body' | 'display';
}

/** Shapes both themes draw with. Each theme extends this with its own strokes. */
export class Pen {
  readonly ctx: CanvasRenderingContext2D;
  readonly style: PenStyle;

  constructor(ctx: CanvasRenderingContext2D, style: PenStyle) {
    this.ctx = ctx;
    this.style = style;
  }

  /** Fills and outlines the current path. */
  paint(fill: Paint | null, stroke: Paint | null = null, width = this.style.lineWidth): void {
    const { ctx } = this;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  path(
    build: (ctx: CanvasRenderingContext2D) => void,
    fill: Paint | null,
    stroke?: Paint | null,
    width?: number,
  ): void {
    this.ctx.beginPath();
    build(this.ctx);
    this.paint(fill, stroke, width);
  }

  /** Runs `draw` with the origin moved to (x, y). Rotation comes before scaling. */
  at(x: number, y: number, draw: () => void, rotation = 0, scaleX = 1, scaleY = scaleX): void {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    if (rotation !== 0) ctx.rotate(rotation);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    draw();
    ctx.restore();
  }

  rect(x: number, y: number, w: number, h: number, fill: Paint): void {
    this.ctx.fillStyle = fill;
    this.ctx.fillRect(x, y, w, h);
  }

  /** Only traces the path, so it can also be used to clip. */
  traceBox(x: number, y: number, w: number, h: number, radius: number): void {
    const { ctx } = this;
    const r = Math.max(0, Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  box(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    fill: Paint | null,
    stroke?: Paint | null,
    width?: number,
  ): void {
    this.traceBox(x, y, w, h, radius);
    this.paint(fill, stroke, width);
  }

  oval(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: Paint | null,
    stroke?: Paint | null,
    width?: number,
    rotation = 0,
  ): void {
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rotation, 0, TAU);
    this.paint(fill, stroke, width);
  }

  arc(x: number, y: number, r: number, from: number, to: number, stroke: Paint, width: number): void {
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, from, to);
    this.paint(null, stroke, width);
  }

  /** Closed shape from a flat list of x, y pairs. */
  poly(points: readonly number[], fill: Paint | null, stroke?: Paint | null, width?: number): void {
    this.trace(points);
    this.ctx.closePath();
    this.paint(fill, stroke, width);
  }

  /** Open line from a flat list of x, y pairs. */
  line(points: readonly number[], stroke: Paint, width?: number): void {
    this.trace(points);
    this.paint(null, stroke, width);
  }

  private trace(points: readonly number[]): void {
    this.ctx.beginPath();
    this.ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) this.ctx.lineTo(points[i], points[i + 1]);
  }

  /** One bend: start, control point, end. */
  curve(points: readonly [number, number, number, number, number, number], stroke: Paint, width?: number): void {
    const [x0, y0, cx, cy, x1, y1] = points;
    this.ctx.beginPath();
    this.ctx.moveTo(x0, y0);
    this.ctx.quadraticCurveTo(cx, cy, x1, y1);
    this.paint(null, stroke, width);
  }

  star(
    x: number,
    y: number,
    r: number,
    fill: Paint | null,
    stroke?: Paint | null,
    width?: number,
    rotation = 0,
    points = 5,
    inner = 0.5,
  ): void {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const angle = rotation - Math.PI / 2 + (i * Math.PI) / points;
      const reach = i % 2 ? r * inner : r;
      ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
    }
    ctx.closePath();
    this.paint(fill, stroke, width);
  }

  heart(x: number, y: number, size: number, fill: Paint | null, stroke?: Paint | null, width?: number): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.9);
    ctx.bezierCurveTo(x - size * 1.5, y - size * 0.1, x - size * 0.9, y - size * 1.15, x, y - size * 0.4);
    ctx.bezierCurveTo(x + size * 0.9, y - size * 1.15, x + size * 1.5, y - size * 0.1, x, y + size * 0.9);
    ctx.closePath();
    this.paint(fill, stroke, width);
  }

  setFont(size: number, face: 'body' | 'display' = 'body'): void {
    const { weight, family } = this.style[face];
    this.ctx.font = `${weight} ${size}px ${family}`;
  }

  textWidth(text: string, size: number, face?: 'body' | 'display'): number {
    this.setFont(size, face);
    return this.ctx.measureText(text).width;
  }

  /** (x, y) is on the baseline. */
  text(text: string, x: number, y: number, size: number, fill: Paint, options: TextOptions = {}): void {
    const { ctx } = this;
    const { align = 'center', stroke, strokeWidth = size * 0.2, maxWidth, face } = options;
    this.setFont(size, face);
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    if (stroke) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.strokeText(text, x, y, maxWidth);
    }
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y, maxWidth);
  }
}
