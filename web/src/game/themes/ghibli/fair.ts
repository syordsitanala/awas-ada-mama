import { mix, type Brush } from './brush';
import { CREAM } from './palette';

const TENTS = [
  [-26, 25, 23, '#d8c08f', '#4c8583'],
  [28, 34, 30, '#e2c792', '#b9793f'],
  [54, 19, 17, '#cfc09a', '#5d7da0'],
] as const;

/** Tents and stalls of the travelling fair. The legs of the wheel stand on the origin. */
export function paintFair(b: Brush, lit = true): void {
  const { ctx } = b;
  const night = (color: string) => (lit ? color : mix(color, '#1c2744', 0.74));
  // Legs that stay behind when the wheel leaves.
  ctx.strokeStyle = night('#7d6a55');
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(0, -22);
  ctx.lineTo(13, 0);
  ctx.stroke();
  for (const [x, w, h, one, other] of TENTS) {
    const wall = -8;
    for (let i = 0; i < 6; i++) {
      const from = x - w / 2 + (i * w) / 6;
      const color = night(i % 2 ? one : other);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, -h);
      ctx.lineTo(from, wall);
      ctx.lineTo(from + w / 6, wall);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = mix(color, '#5a3a3a', 0.35);
      ctx.fillRect(from + 0.6, wall, w / 6 - (i === 5 ? 1.2 : 0), -wall);
    }
    ctx.fillStyle = lit ? CREAM : '#141b33';
    ctx.fillRect(x - w * 0.12, wall + 1, w * 0.24, -wall);
    b.dab(x, -h - 1, 1, 1, night(CREAM));
  }
  for (let i = 0; i < 9; i++) {
    const x = -40 + i * 12.5;
    ctx.fillStyle = night(b.pick(['#8c5e3e', '#6f5a4c', '#a0733f']));
    ctx.fillRect(x, -7, 9, 7);
    ctx.fillStyle = lit ? '#ffdf94' : '#141b33';
    ctx.fillRect(x + 1.4, -5, 6, 3.4);
  }
  if (lit) b.glow(14, -6, 56, '#ffb95e', 0.5);
}
