import { LINE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawFace, type Look } from '../characters/face';

export const SCREEN_WIDTH = 212;
export const SCREEN_HEIGHT = 150;

/** Draws one show with the top left of the screen at the origin. */
export type TvScene = (p: SketchPen, t: number, hot: boolean) => void;

export function fillScreen(p: SketchPen, top: string, bottom = top): void {
  const fade = p.ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
  fade.addColorStop(0, top);
  fade.addColorStop(1, bottom);
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, fade);
}

export function drawCloud(p: SketchPen, x: number, y: number, r: number): void {
  p.puff(
    [
      [x - r, y + r * 0.3, r * 0.62],
      [x, y, r * 0.86],
      [x + r, y + r * 0.3, r * 0.66],
    ],
    WHITE,
    '#a9bfd6',
    1.5,
  );
}

export interface Actor {
  readonly look: Look;
  readonly skin: string;
  readonly turn?: number;
  readonly clothes?: string;
  /** All of the body shows, not only the top. */
  readonly sits?: boolean;
  /** Ears, hats and beaks, around a head that is 100 units wide. */
  readonly behind?: () => void;
  readonly front?: () => void;
}

/** A round head on small shoulders. (x, y) is the middle of the head. */
export function drawActor(
  p: SketchPen,
  x: number,
  y: number,
  size: number,
  { look, skin, turn = 0, clothes, sits = false, behind, front }: Actor,
  t: number,
): void {
  p.resize(x, y + Math.sin(t * 2.6 + x) * 1.2, size, () => {
    behind?.();
    const hem = sits ? 112 : 156;
    if (clothes) p.blob([-28, 32, -46, 62, -54, hem, 0, hem + 6, 54, hem, 46, 62, 28, 32], clothes, LINE, 2.6);
    p.round(0, 0, 51, 45, skin, LINE, 2.7);
    drawFace(p, look, turn, t);
    front?.();
  });
}
