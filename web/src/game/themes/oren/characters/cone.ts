import type { FilmPen } from '../pen';

/** The cone of shame, in the units of the head inside it. Its wide end faces us, the narrow one lies around the neck. */
const RIM = [0, -2, 110, 98] as const;
const COLLAR = [0, 35, 53, 38] as const;

/** A point on the wall: 0 is at the neck, 1 at the rim. */
function onWall(angle: number, out: number): [number, number] {
  const mix = (i: number) => COLLAR[i] + (RIM[i] - COLLAR[i]) * out;
  return [mix(0) + Math.cos(angle) * mix(2), mix(1) + Math.sin(angle) * mix(3)];
}

/** Everything behind the head. The plastic is clear enough to see the shoulders under it. */
export function drawConeBack(p: FilmPen): void {
  const { ctx } = p;
  const wall = ctx.createRadialGradient(0, 35, 40, 0, -2, 112);
  wall.addColorStop(0, 'rgba(84,124,132,.8)');
  wall.addColorStop(0.4, 'rgba(156,192,196,.5)');
  wall.addColorStop(1, 'rgba(233,246,244,.62)');
  p.oval(...RIM, wall);
  const lamp = ctx.createLinearGradient(0, -100, 0, 40);
  lamp.addColorStop(0, 'rgba(224,240,236,.5)');
  lamp.addColorStop(1, 'rgba(224,240,236,0)');
  p.oval(...RIM, lamp);
  for (const angle of [-2.85, -2.2, -1.57, -0.94, -0.29, 0.9, 1.57, 2.24]) {
    p.line([...onWall(angle, 0), ...onWall(angle, 0.97)], 'rgba(255,255,255,.38)', 1.6);
  }
  // The neck, in the shade of the chin.
  const neck = ctx.createLinearGradient(0, 56, 0, 74);
  neck.addColorStop(0, '#451c08');
  neck.addColorStop(1, '#b3611f');
  p.oval(...COLLAR, neck);
  p.oval(...COLLAR, null, 'rgba(20,50,60,.35)', 6);
  p.oval(...COLLAR, null, 'rgba(246,253,251,.95)', 3);
}

export function drawConeFront(p: FilmPen): void {
  const [x, y, rx, ry] = RIM;
  p.oval(x, y, rx, ry, null, '#fbfffe', 5);
  p.oval(x, y, rx - 5, ry - 5, null, 'rgba(20,60,70,.24)', 2);
  // Held together with tape.
  p.at(...onWall(0.98, 0.98), () => p.box(-17, -8, 34, 16, 2, '#f3d58c'), -0.62);
}
