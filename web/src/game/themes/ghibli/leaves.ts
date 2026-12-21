import { mod } from '../../render/math';
import { SCREEN } from './furniture';
import { AMBER, LEAF, LINE, MOSS } from './palette';
import type { CelPen } from './pen';

const COUNT = 18;
const COLORS = [LEAF, AMBER, MOSS, '#b9793f'];

/** The storm on TV blows leaves out of the screen and across the room. `strength` goes from 0 to 1. */
export function drawLeaves(p: CelPen, t: number, strength: number): void {
  if (strength < 0.03) return;
  for (let i = 0; i < COUNT; i++) {
    const life = mod(t * (0.4 + (i % 5) * 0.05) + i * 0.37, 1);
    const x = SCREEN.x + 24 + ((i * 61) % 168) - life * (540 + (i % 4) * 80);
    const y = SCREEN.y + 22 + ((i * 37) % 108) + Math.sin(life * 6 + i) * 34 + life * ((i % 3) - 0.5) * 120;
    const size = (0.55 + life * 1.2) * strength * Math.min(1, life * 9, (1 - life) * 6);
    // Turning in the air makes a leaf narrow and wide again.
    const roll = 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i * 1.7));
    p.at(x, y, () => drawLeaf(p, COLORS[i % COLORS.length]), t * 3.4 + i, size, size * roll);
  }
}

function drawLeaf(p: CelPen, color: string): void {
  p.path(
    (c) => {
      c.moveTo(-10, 0);
      c.quadraticCurveTo(-1, -8, 10, 0);
      c.quadraticCurveTo(-1, 8, -10, 0);
      c.closePath();
    },
    color,
    LINE,
    1.3,
  );
  p.line([-13, 0, 6, 0], LINE, 1);
}
