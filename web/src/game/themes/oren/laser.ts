import { mod, smooth } from '../../render/math';
import { LASER } from './palette';
import type { FilmPen } from './pen';

/** Where the dot likes to land: between the TV and the kid, far from the door. */
const SPOTS: readonly (readonly [number, number])[] = [
  [592, 300],
  [560, 214],
  [512, 404],
  [606, 392],
  [548, 330],
  [470, 344],
  [582, 246],
  [452, 400],
  [562, 398],
];
const STAY = 0.42;

/** Darts to the next spot, then trembles there. */
export function laserAt(t: number): readonly [number, number] {
  const step = Math.floor(t / STAY);
  const jump = smooth(Math.min(1, mod(t, STAY) / 0.13));
  const [from, to] = [SPOTS[mod(step - 1, SPOTS.length)], SPOTS[mod(step, SPOTS.length)]];
  return [
    from[0] + (to[0] - from[0]) * jump + Math.sin(t * 41) * 2.2,
    from[1] + (to[1] - from[1]) * jump + Math.cos(t * 37) * 2.2,
  ];
}

/** Kapten Kucing's laser left the TV. */
export function drawLaser(p: FilmPen, t: number, power: number): void {
  const [x, y] = laserAt(t);
  const [oldX, oldY] = laserAt(t - 0.06);
  p.ctx.globalCompositeOperation = 'lighter';
  p.line([oldX, oldY, x, y], `rgba(255,42,26,${0.4 * power})`, 7);
  p.glow(x, y, 46, LASER, 0.75 * power);
  p.ctx.globalCompositeOperation = 'source-over';
  p.oval(x, y, 6.4 * power, 6.4 * power, '#ff4636');
  p.oval(x, y, 3.2 * power, 3.2 * power, '#ffe9df');
}
