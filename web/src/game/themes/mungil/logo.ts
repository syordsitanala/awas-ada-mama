import { LOGO_LINES } from '../../content/ui';
import { APRICOT, BLUE, LINE, ROSE, SAGE, VIOLET, WHITE } from './palette';
import type { SketchPen } from './pen';

const COLORS = [ROSE, '#f5a552', SAGE, BLUE, VIOLET];
const CENTER = 250;
const WIDTH = 392;

/** The name in biscuit letters. Every letter bobs on its own. */
export function drawLogo(p: SketchPen, t: number): void {
  drawLine(p, LOGO_LINES[0], 96, 84, 0, t);
  drawLine(p, LOGO_LINES[1], 178, 92, 2, t);
}

function drawLine(p: SketchPen, text: string, y: number, wanted: number, offset: number, t: number): void {
  if (!text) return;
  const { ctx } = p;
  const letters = [...text];
  const gap = 0.05;
  const width = (size: number) =>
    letters.reduce((sum, letter) => sum + p.textWidth(letter, size, 'display') + size * gap, -size * gap);
  // Long names shrink to fit the column above the menu.
  const size = wanted * Math.min(1, WIDTH / width(wanted));
  const spots: number[] = [];
  let x = CENTER - width(size) / 2;
  for (const letter of letters) {
    const own = p.textWidth(letter, size, 'display');
    spots.push(x + own / 2);
    x += own + size * gap;
  }
  const eachLetter = (draw: (letter: string, i: number) => void) =>
    letters.forEach((letter, i) => {
      const bob = Math.sin(t * 2.2 + (i + offset) * 0.8) * 2.4;
      p.at(spots[i], y + bob, () => draw(letter, i), (i % 2 ? 1 : -1) * 0.05);
    });
  p.setFont(size, 'display');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  for (const [color, extra, drop] of [
    [LINE, 0.36, 0.05],
    [LINE, 0.36, 0],
    [WHITE, 0.28, 0],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = size * extra;
    eachLetter((letter) => ctx.strokeText(letter, 0, size * drop));
  }
  eachLetter((letter, i) => {
    ctx.fillStyle = COLORS[(i + offset) % COLORS.length];
    ctx.fillText(letter, 0, 0);
  });
  // Icing on top of the first letter of the name.
  p.twinkle(spots[0] - size * 0.24, y - size * 0.66, size * 0.13, WHITE, APRICOT, 1.4);
}
