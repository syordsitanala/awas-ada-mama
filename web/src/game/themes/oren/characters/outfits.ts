import { DARK, spot } from '../soft';
import { paintTop } from './clothes';

export const KHAKI = '#b79a62';
export const SILK = '#f0ebe0';
export const DENIM = '#456f9e';

/** Every teacher has this one. */
export function paintUniform(ctx: CanvasRenderingContext2D): void {
  paintTop(ctx, KHAKI);
  ctx.strokeStyle = 'rgba(70,52,20,.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, 112);
  ctx.rect(20, 40, 26, 24);
  ctx.stroke();
  ctx.fillStyle = '#6a5426';
  for (const y of [28, 54, 80]) ctx.fillRect(-1.8, y, 3.6, 3.6);
  ctx.fillStyle = '#2f6fd0';
  ctx.fillRect(26, 31, 3.4, 14);
  ctx.fillStyle = '#d7342b';
  ctx.fillRect(33, 31, 3.4, 14);
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(-46, 42, 26, 9);
}

export function paintRobe(ctx: CanvasRenderingContext2D): void {
  paintTop(ctx, SILK);
  ctx.strokeStyle = '#d7342b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.quadraticCurveTo(-8, 40, 24, 78);
  ctx.moveTo(30, 2);
  ctx.quadraticCurveTo(14, 30, 0, 44);
  ctx.stroke();
  ctx.fillStyle = '#b3241c';
  ctx.fillRect(-76, 78, 152, 18);
  spot(ctx, 0, 100, 80, 10, DARK, 0.4);
}

export function paintLace(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = 'rgba(214,166,84,.7)';
  ctx.lineWidth = 1.3;
  for (let row = 0; row < 8; row++) {
    for (let i = -4; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(i * 18 + (row % 2) * 9, row * 16, 6.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function paintDots(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(255,240,200,.85)';
  for (let row = 0; row < 8; row++) {
    for (let i = -4; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(i * 20 + (row % 2) * 10, row * 16, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Beige shirt under open denim. */
export function paintJacket(ctx: CanvasRenderingContext2D): void {
  paintTop(ctx, DENIM, (c) => {
    c.fillStyle = '#cfae86';
    c.beginPath();
    c.moveTo(-22, -10);
    c.bezierCurveTo(-30, 40, -26, 80, -20, 124);
    c.lineTo(24, 124);
    c.bezierCurveTo(30, 80, 30, 40, 22, -10);
    c.fill();
  });
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#e3a64b';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 2]);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 26, 4);
    ctx.bezierCurveTo(side * 33, 40, side * 31, 80, side * 25, 110);
    ctx.moveTo(side * 34, 44);
    ctx.lineTo(side * 58, 42);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#2f5480';
    ctx.beginPath();
    ctx.moveTo(side * 12, -4);
    ctx.lineTo(side * 40, -2);
    ctx.lineTo(side * 34, 24);
    ctx.lineTo(side * 18, 10);
    ctx.fill();
  }
  ctx.fillStyle = '#e8c27a';
  for (const y of [40, 64, 88]) {
    ctx.beginPath();
    ctx.arc(-29, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
