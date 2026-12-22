import { paintHair, shineBetween, type Strand } from '../hair';
import { paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot } from '../soft';

export type WigParts = {
  readonly bowlCut: Part;
  readonly curlers: Part;
};

export function paintWigs(density: number): WigParts {
  return {
    bowlCut: paintPart([-80, -100, 160, 92], density, paintBowlCut),
    curlers: paintPart([-84, -112, 168, 128], density, paintCurlers),
  };
}

/** Cut around a bowl, and at least one size too big. */
function paintBowlCut(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#0b0b10';
  ctx.beginPath();
  ctx.moveTo(-56, -23);
  ctx.bezierCurveTo(-68, -23, -73, -34, -71, -47);
  ctx.bezierCurveTo(-67, -74, -34, -92, 0, -87);
  ctx.bezierCurveTo(34, -92, 67, -74, 71, -47);
  ctx.bezierCurveTo(73, -34, 68, -23, 56, -23);
  ctx.bezierCurveTo(30, -28, -30, -28, -56, -23);
  ctx.fill();
  const shine = shineBetween(ctx, -92, -22, [
    [0, '#23252e'],
    [0.28, '#343947'],
    [0.5, '#7f90ab'],
    [0.6, '#525f78'],
    [0.76, '#1d1f28'],
    [1, '#0b0b0f'],
  ]);
  const strand = (u: number, loose: number): Strand => {
    const x = (u * 2 - 1) * 1.04;
    const far = Math.abs(x);
    const tip = -25.5 - (1 - far ** 3) * 1.6 + loose * 1.7;
    return [
      ...([x * 9, -86.5 - far * 1.5] as const),
      ...([x * (50 + loose), -93 + far * 9] as const),
      ...([x * (79 - far * 3) + loose, -58 + far * 4] as const),
      ...([x * (72 - far ** 6 * 15) + loose * 1.6, tip] as const),
    ];
  };
  paintHair(ctx, { strand, count: 900, dark: '#07070b', shine, width: 0.9 }, 51);
  spot(ctx, -24, -62, 34, 12, LIGHT, 0.12);
  // A few that would not lie down.
  ctx.strokeStyle = '#121319';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (const [x, length, lean] of [
    [-6, 9, -2],
    [1, 12, 1.5],
    [7, 8, 2.5],
    [-31, 6, -2],
    [34, 7, 2],
  ]) {
    ctx.moveTo(x, -29);
    ctx.quadraticCurveTo(x + lean * 0.3, -24, x + lean, -28 + length);
  }
  ctx.stroke();
}

/** Mama never takes them out. */
function paintCurlers(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#26130c';
  ctx.beginPath();
  ctx.moveTo(-60, 2);
  ctx.bezierCurveTo(-76, -16, -72, -58, -46, -76);
  ctx.bezierCurveTo(-20, -92, 20, -92, 46, -76);
  ctx.bezierCurveTo(72, -58, 76, -16, 60, 2);
  ctx.bezierCurveTo(56, -14, 48, -26, 36, -30);
  ctx.bezierCurveTo(14, -36, -14, -36, -36, -30);
  ctx.bezierCurveTo(-48, -26, -56, -14, -60, 2);
  ctx.fill();
  const shine = shineBetween(ctx, -90, 4, [
    [0, '#5b3322'],
    [0.3, '#8a5538'],
    [0.5, '#4a281a'],
    [0.75, '#6d4029'],
    [1, '#2a150d'],
  ]);
  const strand = (u: number, loose: number): Strand => {
    const x = u * 2 - 1;
    const far = Math.abs(x);
    const side = far > 0.55;
    const tip = side ? Math.sign(x) * (39 + (far - 0.55) * 55) : x * 68;
    return [
      ...([x * 30, -84 + far * 4] as const),
      ...([x * 64, -84 + far * 16] as const),
      ...([x * 76 + loose, -50 + far * 14] as const),
      ...([tip + loose * 2, side ? -2 - loose * 4 : -31 + loose * 2] as const),
    ];
  };
  paintHair(ctx, { strand, count: 620, dark: '#1f0f09', shine }, 52);
  for (const [x, y, angle] of [
    [-50, -66, -0.95],
    [50, -66, 0.95],
    [-29, -84, -0.42],
    [29, -84, 0.42],
    [0, -91, 0],
    [-22, -56, -0.2],
    [22, -56, 0.2],
  ]) {
    paintCurler(ctx, x, y, angle);
  }
}

function paintCurler(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  spot(ctx, 2, 7, 22, 10, DARK, 0.5);
  const plastic = ctx.createLinearGradient(0, -10, 0, 10);
  plastic.addColorStop(0, '#f9a9c4');
  plastic.addColorStop(0.3, '#ffd3e1');
  plastic.addColorStop(0.62, '#ec6f9b');
  plastic.addColorStop(1, '#9c2f58');
  ctx.fillStyle = plastic;
  ctx.beginPath();
  ctx.roundRect(-17, -9.5, 34, 19, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(110,20,56,.5)';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.ellipse(-13 + i * 2.9, i % 2 ? -3.4 : 3.2, 0.95, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A lock of hair around it.
  const lock = ctx.createLinearGradient(0, -11, 0, 11);
  lock.addColorStop(0, '#7a472e');
  lock.addColorStop(0.35, '#a66d49');
  lock.addColorStop(1, '#2a150d');
  ctx.fillStyle = lock;
  ctx.beginPath();
  ctx.roundRect(-10.5, -11, 21, 22, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,16,8,.55)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    ctx.moveTo(-9 + i * 2.3, -10.4);
    ctx.quadraticCurveTo(-8 + i * 2.3, 0, -9 + i * 2.3, 10.4);
  }
  ctx.stroke();
  ctx.restore();
}
