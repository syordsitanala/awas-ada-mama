import { CREAM, LINE, PINK, ROSE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawFace } from './face';

const FUR = '#ffc78d';
const STRIPE = '#e79a55';
const MASK = '#6f86cf';

/** Kapten Kucing in the air. The origin is the middle of his head, which is about 100 units wide. */
export function drawKapten(p: SketchPen, t: number, punching: boolean): void {
  const flap = Math.sin(t * 9) * 8;
  p.blob([-16, 34, -64, 28 + flap, -112, 44 - flap, -98, 78 + flap, -60, 84, -14, 72], ROSE, LINE, 2.6);
  p.sketch([-30, 48, -66, 50 + flap * 0.6, -96, 58], '#c95a70', 2);
  p.tube([-14, 78, -34, 94, -56, 92 + flap * 0.5], 11, FUR);
  p.tube([10, 80, -6, 100, -22, 106 - flap * 0.4], 13, FUR);
  p.tube([-20, 74, -38, 74, -50, 62 + flap], 8, FUR);
  p.blob([-20, 34, -26, 62, -10, 84, 12, 84, 28, 62, 22, 34], FUR, LINE, 2.6);
  p.oval(3, 62, 13, 16, CREAM);
  p.star(4, 56, 8.5, '#ffe08f', LINE, 1.9);
  for (const side of [-1, 1]) {
    p.blob([side * 44, -20, side * 47, -58, side * 38, -58, side * 14, -40], FUR, LINE, 2.6);
    p.poly([side * 40, -26, side * 41, -48, side * 23, -38], PINK);
  }
  p.round(0, 0, 52, 44, FUR, LINE, 2.7);
  for (const x of [-12, 0, 12]) p.sketch([x, -42, x * 0.9, -28], STRIPE, 4.4);
  p.oval(9, 24, 24, 15, CREAM);
  p.blob([-49, 2, -30, -9, 9, -4, 34, -9, 50, 0, 47, 17, 30, 23, 9, 16, -14, 23, -44, 18], MASK, LINE, 2.3);
  for (const x of [-12, 28]) p.oval(x, 9, 11, 11, WHITE);
  const look = punching
    ? ({ eyes: 'dot', mouth: 'laugh', brows: 'angry' } as const)
    : ({ eyes: 'dot', mouth: 'cat' } as const);
  drawFace(p, look, 0.9, t);
  for (const side of [-1, 1]) {
    p.line([side * 46, 24, side * 66, 20], LINE, 1.8);
    p.line([side * 45, 30, side * 64, 32], LINE, 1.8);
  }
  const reach = punching ? 86 : 72;
  p.tube([20, 48, 48, 50, reach, 34], 13, FUR);
  p.round(reach + 3, 33, 11.5, 10.5, CREAM, LINE, 2.5);
}
