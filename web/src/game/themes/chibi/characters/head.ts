import { INK, SKIN } from '../palette';
import type { ChibiPen } from '../pen';
import { drawEye, drawMouth, type EyeLook, type MouthKind } from './face';

/** Hair and other things in front of or behind the head. The origin is the middle of the head. */
export type HeadPart = (p: ChibiPen, r: number, line: number, t: number) => void;

export interface Look extends EyeLook {
  readonly mouth?: MouthKind;
  readonly mouthSize?: number;
  readonly brow?: 'up' | 'down' | 'flat';
  readonly blush?: number;
  readonly pale?: boolean;
  readonly tears?: boolean;
  /** Which way the face points: 1 is right. */
  readonly turn?: number;
}

export interface HeadOptions extends Look {
  readonly back?: HeadPart;
  readonly front?: HeadPart;
}

function traceHead(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.1);
  ctx.bezierCurveTo(-r * 1.02, -r * 0.95, r * 1.02, -r * 0.95, r, -r * 0.1);
  ctx.bezierCurveTo(r * 1.02, r * 0.52, r * 0.55, r * 0.92, 0, r * 0.92);
  ctx.bezierCurveTo(-r * 0.55, r * 0.92, -r * 1.02, r * 0.52, -r, -r * 0.1);
  ctx.closePath();
}

export function drawHead(p: ChibiPen, r: number, t: number, look: HeadOptions): void {
  const { ctx } = p;
  const skin = look.skin ?? SKIN;
  const line = Math.max(1.4, r * 0.06);
  const shift = (look.turn ?? 0) * r * 0.1;
  const eyeX = r * 0.43;
  const eyeY = r * 0.25;
  const eyeR = r * 0.3;

  look.back?.(p, r, line, t);
  p.oval(-r * 0.99, r * 0.2, r * 0.15, r * 0.19, skin, INK, line);
  p.oval(r * 0.99, r * 0.2, r * 0.15, r * 0.19, skin, INK, line);

  ctx.save();
  traceHead(ctx, r);
  p.paint(skin);
  ctx.clip();
  drawFaceShadow(p, r);
  if (look.pale) {
    const chill = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.7);
    chill.addColorStop(0, 'rgba(84,104,214,.75)');
    chill.addColorStop(1, 'rgba(84,104,214,0)');
    p.rect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4, chill);
  }
  ctx.restore();
  traceHead(ctx, r);
  p.paint(null, INK, line);

  const blush = `rgba(255,96,116,${look.blush ?? 0.38})`;
  p.oval(shift - r * 0.64, r * 0.56, r * 0.16, r * 0.1, blush);
  p.oval(shift + r * 0.64, r * 0.56, r * 0.16, r * 0.1, blush);
  if (look.tears) {
    drawTears(p, r, t, shift - eyeX, eyeY, eyeR);
    drawTears(p, r, t, shift + eyeX, eyeY, eyeR);
  }
  drawEye(p, shift - eyeX, eyeY, eyeR, -1, look);
  drawEye(p, shift + eyeX, eyeY, eyeR, 1, look);
  drawMouth(p, shift, r * 0.65, r * (look.mouthSize ?? 0.19), look.mouth ?? 'flat', Math.max(1.2, r * 0.05));
  look.front?.(p, r, line, t);
  if (look.brow) drawBrows(p, r, look.brow, shift, eyeX, eyeY - eyeR * 1.5);
}

/** Shade from the fringe, plus a crescent on the left and the chin. */
function drawFaceShadow(p: ChibiPen, r: number): void {
  const { ctx } = p;
  p.rect(-r * 1.2, -r * 1.2, r * 2.4, r * 1.26, 'rgba(232,120,104,.2)');
  ctx.beginPath();
  ctx.rect(-r * 2, -r * 2, r * 4, r * 4);
  ctx.moveTo(r * 1.2, -r * 0.08);
  ctx.ellipse(r * 0.16, -r * 0.08, r * 1.04, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(232,120,104,.26)';
  ctx.fill('evenodd');
}

function drawTears(p: ChibiPen, r: number, t: number, x: number, eyeY: number, eyeR: number): void {
  const w = eyeR * 0.55;
  const top = eyeY + eyeR * 0.4;
  p.path((c) => {
    c.moveTo(x - w, top);
    c.quadraticCurveTo(x - w * 1.3, r * 0.6, x - w * 0.9 + Math.sin(t * 8) * r * 0.02, r * 0.74);
    c.lineTo(x + w * 0.9 + Math.sin(t * 8 + 1) * r * 0.02, r * 0.74);
    c.quadraticCurveTo(x + w * 1.3, r * 0.6, x + w, top);
    c.closePath();
  }, 'rgba(120,208,255,.9)');
}

function drawBrows(p: ChibiPen, r: number, brow: 'up' | 'down' | 'flat', shift: number, eyeX: number, y: number): void {
  const w = r * 0.17;
  const tilt = { down: r * 0.09, up: -r * 0.08, flat: 0 }[brow];
  for (const side of [-1, 1]) {
    p.line([shift + side * (eyeX + w), y - tilt, shift + side * (eyeX - w), y + tilt], INK, r * 0.07);
  }
}
