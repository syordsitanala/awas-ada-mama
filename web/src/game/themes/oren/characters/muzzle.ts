import { paintFur } from '../fur';
import type { Box } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';

export const MUZZLE_BOX: Box = [-36, -2, 72, 64];

/** Nose, mouth and chin. The mouth is a flat line that bends down, whatever happens. */
export function paintMuzzle(ctx: CanvasRenderingContext2D, hissing: boolean): void {
  const drop = hissing ? 13 : 0;
  chin(ctx, drop);
  if (hissing) paintJaws(ctx);
  for (const s of [-1, 1]) {
    paintFur(
      ctx,
      {
        box: [-32, 8, 64, 34],
        shape: (c) => c.ellipse(s * 11.5, 22, 15.5, 10.6, s * 0.34, 0, Math.PI * 2),
        tones(m) {
          m.fillStyle = 'rgba(255,255,255,.66)';
          m.fillRect(-40, 0, 80, 60);
          for (const [y, bend] of [
            [17.5, 1],
            [22, 3],
            [26.5, 5],
          ]) {
            stripe(m, [s * 7, y, s * 15, y + bend * 0.4, s * 27, y + bend], 1.5, '#6a6a6a');
          }
          spot(m, s * 13, 34, 22, 9, DARK, 0.5);
          spot(m, s * 28, 26, 8, 12, DARK, 0.24);
          spot(m, s * 10, 17, 10, 6, LIGHT, 0.6);
        },
        flow: (x, y) => Math.atan2(y - 12, x * 1.5),
        length: 3.4,
      },
      s > 0 ? 21 : 22,
    );
    ctx.fillStyle = 'rgba(96,44,16,.75)';
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(s * (10 + i * 3.6 + row), 18 + row * 4 + i * 0.6, 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (!hissing) paintPout(ctx);
  paintNose(ctx);
}

function chin(ctx: CanvasRenderingContext2D, drop: number): void {
  paintFur(
    ctx,
    {
      box: [-24, 24 + drop, 48, 34],
      shape: (c) => c.ellipse(0, 35 + drop, 16, 10, 0, 0, Math.PI * 2),
      tones(m) {
        m.fillStyle = 'rgba(255,255,255,.56)';
        m.fillRect(-40, 0, 80, 80);
        spot(m, 0, 27 + drop, 19, 6, DARK, 0.6);
        spot(m, 0, 48 + drop, 24, 8, DARK, 0.36);
      },
      flow: (x) => Math.PI / 2 - x * 0.05,
      length: 3.6,
    },
    23,
  );
}

function paintPout(ctx: CanvasRenderingContext2D): void {
  ctx.lineCap = 'round';
  for (const [width, color] of [
    [4.4, 'rgba(110,48,16,.26)'],
    [1.25, '#43190a'],
  ] as const) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.lineTo(0, 20.5);
    for (const s of [-1, 1]) {
      ctx.moveTo(0, 20.5);
      ctx.bezierCurveTo(s * 4, 21.2, s * 9, 23, s * 14, 29);
    }
    ctx.stroke();
  }
}

/** Open wide: gums, tongue and four fangs. */
function paintJaws(ctx: CanvasRenderingContext2D): void {
  const mouth = ctx.createLinearGradient(0, 18, 0, 48);
  mouth.addColorStop(0, '#4a0f12');
  mouth.addColorStop(0.6, '#8c2a2c');
  mouth.addColorStop(1, '#c4595a');
  ctx.fillStyle = mouth;
  ctx.beginPath();
  ctx.moveTo(-17, 25);
  ctx.bezierCurveTo(-9, 19, 9, 19, 17, 25);
  ctx.bezierCurveTo(18, 38, 10, 49, 0, 49);
  ctx.bezierCurveTo(-10, 49, -18, 38, -17, 25);
  ctx.fill();
  ctx.fillStyle = '#e88a8a';
  ctx.beginPath();
  ctx.ellipse(0, 43, 7.4, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 13, 26);
    ctx.quadraticCurveTo(s * 11, 34, s * 9.6, 38);
    ctx.quadraticCurveTo(s * 7.6, 32, s * 7.4, 26);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 11, 46);
    ctx.quadraticCurveTo(s * 9.6, 41, s * 9, 38.6);
    ctx.quadraticCurveTo(s * 7.4, 42, s * 6.8, 47);
    ctx.fill();
  }
}

function paintNose(ctx: CanvasRenderingContext2D): void {
  const skin = ctx.createLinearGradient(0, 4, 0, 15);
  skin.addColorStop(0, '#f0a08c');
  skin.addColorStop(0.5, '#dd7d6c');
  skin.addColorStop(1, '#a64a40');
  ctx.beginPath();
  ctx.moveTo(-7.4, 5.4);
  ctx.bezierCurveTo(-4, 3.4, 4, 3.4, 7.4, 5.4);
  ctx.bezierCurveTo(9, 7.6, 3.6, 13.4, 0, 14.6);
  ctx.bezierCurveTo(-3.6, 13.4, -9, 7.6, -7.4, 5.4);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,40,30,.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.strokeStyle = '#5a1f1a';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * 5.6, 8.4);
    ctx.quadraticCurveTo(s * 4.4, 11, s * 2.2, 10.6);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,235,225,.75)';
  ctx.beginPath();
  ctx.ellipse(-1.6, 6.2, 2.7, 1, -0.1, 0, Math.PI * 2);
  ctx.fill();
}
