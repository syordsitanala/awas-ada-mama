import type { Sprite } from '../../../render/sprite';
import type { Brush, Shape } from '../brush';
import { drawFace, type Expression, type FaceShape } from '../characters/face';
import { LINE, PAPER } from '../palette';
import type { CelPen } from '../pen';

export const SCREEN_WIDTH = 212;
export const SCREEN_HEIGHT = 150;

/** One painted layer of a show. Layers wider than the screen scroll past. */
export interface Layer {
  readonly width: number;
  paint(b: Brush): void;
}

export interface Show {
  readonly layers: readonly Layer[];
  /** Draws with the top left of the screen at the origin. `layers` are the paintings, in the same order. */
  draw(p: CelPen, layers: readonly Sprite[], t: number, hot: boolean): void;
}

export function drawLayer(p: CelPen, sprite: Sprite, width = SCREEN_WIDTH, x = 0, y = 0): void {
  p.ctx.drawImage(sprite, x, y, width, SCREEN_HEIGHT);
}

/** Repeats a wide layer while it slides to the left. */
export function drawScrolling(p: CelPen, sprite: Sprite, width: number, distance: number, y = 0): void {
  const offset = ((distance % width) + width) % width;
  drawLayer(p, sprite, width, -offset, y);
  if (width - offset < SCREEN_WIDTH) drawLayer(p, sprite, width, width - offset - 0.5, y);
}

export interface Bust {
  readonly face: FaceShape;
  readonly expression: Expression;
  readonly cloth: string;
  readonly clothShade: string;
  readonly tilt?: number;
  /** Behind and in front of the head, with the middle of the head at the origin. */
  back?(): void;
  front?(): void;
  /** On the clothes, with the middle of the head at the origin. */
  clothes?(): void;
}

/** Head and shoulders. The origin is the middle of the head. */
export function drawBust(p: CelPen, x: number, y: number, t: number, bust: Bust): void {
  const { face, expression, cloth, clothShade, tilt = 0 } = bust;
  const { r } = face;
  const line = face.line ?? 1;
  const body: Shape = (c) => {
    c.moveTo(-r * 0.42, r * 1.02);
    c.bezierCurveTo(-r * 0.8, r * 1.24, -r * 1.42, r * 1.24, -r * 1.56, r * 1.94);
    c.lineTo(-r * 1.7, r * 4);
    c.lineTo(r * 1.7, r * 4);
    c.lineTo(r * 1.56, r * 1.94);
    c.bezierCurveTo(r * 1.42, r * 1.24, r * 0.8, r * 1.24, r * 0.42, r * 1.02);
    c.closePath();
  };
  p.at(x, y, () => {
    p.at(0, 0, () => bust.back?.(), tilt);
    p.cel(
      (c) => c.rect(-r * 0.3, r * 0.6, r * 0.6, r * 0.7),
      face.skin ?? '#e2b18a',
      face.shade ?? '#bb8360',
      (c) => c.rect(-r * 0.3, r * 0.6, r * 0.6, r * 0.46),
      1.4 * line,
    );
    p.cel(
      body,
      cloth,
      clothShade,
      (c) => {
        c.moveTo(-r * 2, r);
        c.lineTo(-r * 0.5, r);
        c.quadraticCurveTo(-r * 0.9, r * 2, -r * 0.6, r * 4);
        c.lineTo(-r * 2, r * 4);
        c.closePath();
      },
      1.7 * line,
    );
    bust.clothes?.();
    p.at(
      0,
      0,
      () => {
        drawFace(p, face, expression, t);
        bust.front?.();
      },
      tilt,
    );
  });
}

/** Balloon cut from paper, with its tail pointing at (tx, ty). */
export function drawSpeech(p: CelPen, text: string, x: number, y: number, size: number, tx: number, ty: number): void {
  const w = p.textWidth(text, size) + size * 1.3;
  const h = size * 1.75;
  const tail = [x - size * 0.5, y + h * 0.3, tx, ty, x + size * 0.45, y + h * 0.3] as const;
  p.poly(tail, PAPER, LINE, 1.3);
  p.box(x - w / 2, y - h / 2, w, h, h * 0.46, PAPER, LINE, 1.3);
  p.poly(
    [x - size * 0.38, y + h * 0.26, tx + (x - tx) * 0.12, ty + (y - ty) * 0.12, x + size * 0.33, y + h * 0.26],
    PAPER,
  );
  p.text(text, x, y + size * 0.34, size, '#4b3226');
}
