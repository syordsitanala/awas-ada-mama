import { WHITE } from '../palette';
import type { ChibiPen } from '../pen';

export const SCREEN_WIDTH = 212;
export const SCREEN_HEIGHT = 150;

/** Draws one show with the top left of the screen at the origin. */
export type TvScene = (p: ChibiPen, t: number, hot: boolean) => void;

export function fillScreen(p: ChibiPen, fill: string | CanvasGradient): void {
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, fill);
}

export function verticalFade(p: ChibiPen, top: string, bottom: string): CanvasGradient {
  const fade = p.ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
  fade.addColorStop(0, top);
  fade.addColorStop(1, bottom);
  return fade;
}

export function drawCloud(p: ChibiPen, x: number, y: number, r: number): void {
  p.oval(x - r * 0.9, y + r * 0.2, r * 0.7, r * 0.6, WHITE);
  p.oval(x, y, r, r * 0.85, WHITE);
  p.oval(x + r * 0.95, y + r * 0.2, r * 0.75, r * 0.62, WHITE);
}
