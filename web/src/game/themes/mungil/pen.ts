import { createRng } from '../../engine/rng';
import { clamp, TAU } from '../../render/math';
import { Pen, type Paint } from '../../render/pen';
import { LINE, PAPER, PEN_STYLE, TEAR, TEAR_LINE, WHITE } from './palette';

/** Flat list of x, y pairs. */
export type Points = readonly number[];

/** Three drawings of every shape take turns, like in animation made by hand. */
const DRAWINGS = 3;
const TURNS_PER_SECOND = 5;
const WOBBLE = 0.7;

const rng = createRng(7);
const NOISE = Array.from({ length: 1024 }, () => (rng() * 2 - 1) * WOBBLE);
const CIRCLE = Array.from({ length: 8 }, (_, i) => [Math.cos((i * TAU) / 8), Math.sin((i * TAU) / 8)] as const);

/** A pencil in a hand that is never quite still. Shapes are smooth curves through a few points. */
export class SketchPen extends Pen {
  private drawing = 0;
  private shape = 0;
  private weight = 1;
  private readonly xs: number[] = [];
  private readonly ys: number[] = [];

  constructor(ctx: CanvasRenderingContext2D) {
    super(ctx, PEN_STYLE);
  }

  /** Starts a frame. A pen that never gets this call draws lines that stand still. */
  tremble(t: number): void {
    this.drawing = Math.floor(t * TURNS_PER_SECOND) % DRAWINGS;
    this.shape = 0;
  }

  /** For things that must not tremble, such as the meters. */
  steady(draw: () => void): void {
    const { drawing, shape } = this;
    this.drawing = 0;
    this.shape = 600;
    draw();
    this.drawing = drawing;
    this.shape = shape;
  }

  /** Like `at`, but lines do not get as thin as the drawing gets small. */
  resize(x: number, y: number, scale: number, draw: () => void, rotation = 0): void {
    const { weight } = this;
    this.weight = weight / Math.sqrt(scale);
    this.at(x, y, draw, rotation, scale);
    this.weight = weight;
  }

  override paint(fill: Paint | null, stroke: Paint | null = null, width = this.style.lineWidth): void {
    super.paint(fill, stroke, width * this.weight);
  }

  private through(points: Points, closed: boolean): void {
    const { ctx, xs, ys } = this;
    const count = points.length / 2;
    const seed = ++this.shape * 53 + this.drawing * 331;
    for (let i = 0; i < count; i++) {
      xs[i] = points[i * 2] + NOISE[(seed + i * 2) & 1023];
      ys[i] = points[i * 2 + 1] + NOISE[(seed + i * 2 + 1) & 1023];
    }
    const near = (i: number) => (closed ? (i + count) % count : clamp(i, 0, count - 1));
    ctx.beginPath();
    ctx.moveTo(xs[0], ys[0]);
    for (let i = 0; i < (closed ? count : count - 1); i++) {
      const before = near(i - 1);
      const to = near(i + 1);
      const after = near(i + 2);
      ctx.bezierCurveTo(
        xs[i] + (xs[to] - xs[before]) / 6,
        ys[i] + (ys[to] - ys[before]) / 6,
        xs[to] - (xs[after] - xs[i]) / 6,
        ys[to] - (ys[after] - ys[i]) / 6,
        xs[to],
        ys[to],
      );
    }
    if (closed) ctx.closePath();
  }

  /** Closed shape through the points. */
  blob(points: Points, fill: Paint | null, line: Paint | null = LINE, width?: number): void {
    this.through(points, true);
    this.paint(fill, line, width);
  }

  /** Open line through the points. */
  sketch(points: Points, line: Paint = LINE, width?: number): void {
    this.through(points, false);
    this.paint(null, line, width);
  }

  /** Arm, stalk or ribbon: a thick line with an outline. */
  tube(points: Points, width: number, fill: Paint, line = 2.3): void {
    this.through(points, false);
    this.paint(null, LINE, width + (line * 2) / this.weight);
    this.paint(null, fill, width);
  }

  round(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: Paint | null,
    line: Paint | null = LINE,
    width?: number,
    rotation = 0,
  ): void {
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const points = CIRCLE.flatMap(([u, v]) => [x + u * rx * cos - v * ry * sin, y + u * rx * sin + v * ry * cos]);
    this.blob(points, fill, line, width);
  }

  /** Box with soft corners and slightly swollen sides. */
  tile(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    fill: Paint | null,
    line: Paint | null = LINE,
    width?: number,
  ): void {
    const r = Math.min(radius, w / 2, h / 2);
    const c = r * 0.29;
    const [right, bottom] = [x + w, y + h];
    const { ctx } = this;
    const n = (i: number) => NOISE[(this.shape * 53 + this.drawing * 331 + i) & 1023];
    this.shape++;
    ctx.beginPath();
    ctx.moveTo(x + r, y + n(0));
    ctx.quadraticCurveTo(x + w / 2, y - 1 + n(1), right - r, y + n(2));
    ctx.bezierCurveTo(right - c, y, right, y + c, right + n(3), y + r);
    ctx.quadraticCurveTo(right + 1 + n(4), y + h / 2, right + n(5), bottom - r);
    ctx.bezierCurveTo(right, bottom - c, right - c, bottom, right - r, bottom + n(6));
    ctx.quadraticCurveTo(x + w / 2, bottom + 1 + n(7), x + r, bottom + n(8));
    ctx.bezierCurveTo(x + c, bottom, x, bottom - c, x + n(9), bottom - r);
    ctx.quadraticCurveTo(x - 1 + n(10), y + h / 2, x + n(11), y + r);
    ctx.bezierCurveTo(x, y + c, x + c, y, x + r, y + n(0));
    ctx.closePath();
    this.paint(fill, line, width);
  }

  /** Four soft points. */
  twinkle(x: number, y: number, r: number, fill: Paint, line: Paint | null = null, width?: number): void {
    if (r <= 0) return;
    const inner = r * 0.16;
    this.path(
      (c) => {
        c.moveTo(x, y - r);
        c.quadraticCurveTo(x + inner, y - inner, x + r, y);
        c.quadraticCurveTo(x + inner, y + inner, x, y + r);
        c.quadraticCurveTo(x - inner, y + inner, x - r, y);
        c.quadraticCurveTo(x - inner, y - inner, x, y - r);
        c.closePath();
      },
      fill,
      line,
      width,
    );
  }

  drop(x: number, y: number, size: number, rotation = 0): void {
    this.at(
      x,
      y,
      () =>
        this.path(
          (c) => {
            c.moveTo(0, -size * 1.4);
            c.bezierCurveTo(size * 0.5, -size * 0.6, size, -size * 0.1, size, size * 0.35);
            c.bezierCurveTo(size, size * 1.25, -size, size * 1.25, -size, size * 0.35);
            c.bezierCurveTo(-size, -size * 0.1, -size * 0.5, -size * 0.6, 0, -size * 1.4);
            c.closePath();
          },
          TEAR,
          TEAR_LINE,
          1.6,
        ),
      rotation,
    );
  }

  /** Cloud, puff of steam or bush: circles with one outline around all of them. */
  puff(circles: readonly (readonly [number, number, number])[], fill: Paint, line: Paint | null = LINE, width = 2.3) {
    if (line) for (const [x, y, r] of circles) this.oval(x, y, r, r, null, line, width * 2);
    for (const [x, y, r] of circles) this.oval(x, y, r, r, fill);
  }

  flower(x: number, y: number, r: number, petals: Paint, line: Paint | null = null): void {
    const around = Array.from({ length: 5 }, (_, i) => {
      const angle = (i * TAU) / 5 - 1.57;
      return [x + Math.cos(angle) * r * 0.8, y + Math.sin(angle) * r * 0.8, r * 0.62] as const;
    });
    this.puff(around, petals, line, 1.3);
    this.oval(x, y, r * 0.45, r * 0.45, '#ffd56b');
  }

  /** Loud words: colour, white rim, pencil around it. */
  shout(text: string, x: number, y: number, size: number, fill: Paint, maxWidth?: number): void {
    const { ctx } = this;
    this.setFont(size, 'display');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = size * 0.4 + 3.6;
    ctx.strokeText(text, x, y, maxWidth);
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = size * 0.4;
    ctx.strokeText(text, x, y, maxWidth);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y, maxWidth);
  }

  /** Quiet words, straight from the pencil. */
  mutter(text: string, x: number, y: number, size: number, maxWidth?: number): void {
    this.text(text, x, y, size, LINE, { stroke: PAPER, strokeWidth: size * 0.36, maxWidth });
  }

  /** Speech bubble centred on (x, y) with its tail pointing at (tx, ty). */
  speech(text: string, x: number, y: number, size: number, tx: number, ty: number, maxWidth: number): void {
    const w = Math.min(this.textWidth(text, size), maxWidth) + size * 1.7;
    const h = size * 2.1;
    const line = Math.max(1.5, size * 0.11);
    const base = clamp(tx, x - w / 2 + size * 1.4, x + w / 2 - size * 1.4);
    this.poly([base - size * 0.6, y, tx, ty, base + size * 0.6, y], WHITE, LINE, line);
    this.tile(x - w / 2, y - h / 2, w, h, h * 0.5, WHITE, LINE, line);
    this.poly([base - size * 0.45, y, base + (tx - base) * 0.8, y + (ty - y) * 0.8, base + size * 0.45, y], WHITE);
    this.text(text, x, y + size * 0.35, size, LINE, { maxWidth });
  }
}
