import { mix, type Box, type Brush } from './brush';

const GAP = '#20151b';

/** One board. Grain runs along its longer side. */
export function paintBoard(b: Brush, [x, y, w, h]: Box, color: string, grain = 14): void {
  const upright = h > w;
  const long = Math.max(w, h);
  b.area(
    (c) => c.rect(x, y, w, h),
    color,
    [x, y, w, h],
    [mix(color, '#1c1220', 0.3), mix(color, '#e0a86c', 0.2), mix(color, '#2c1c24', 0.16), mix(color, '#f2c78c', 0.1)],
    {
      count: grain,
      length: long * 0.42,
      width: Math.max(1.6, Math.min(w, h) * 0.13),
      angle: upright ? Math.PI / 2 : 0,
      sway: 0.03,
      alpha: 0.5,
    },
  );
  const { ctx } = b;
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = mix(color, '#ffd9a0', 0.32);
  if (upright) ctx.fillRect(x + 0.6, y, 1.1, h);
  else ctx.fillRect(x, y + 0.6, w, 1.2);
  ctx.globalAlpha = 1;
  ctx.fillStyle = GAP;
  if (upright) ctx.fillRect(x + w - 1.3, y, 1.3, h);
  else ctx.fillRect(x, y + h - 1.3, w, 1.3);
}
