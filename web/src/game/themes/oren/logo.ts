import { LOGO_LINES } from '../../content/ui';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { Cast } from './characters/cat';
import { drawTail } from './characters/limbs';
import { paintFur } from './fur';
import { INK } from './palette';
import { drawPart } from './parts';
import { FilmPen } from './pen';
import { DARK, LIGHT, spot, stripe } from './soft';

const BOX = { x: 20, y: 18, w: 470, h: 182 } as const;
const CENTER = 250;
const WIDTH = 392;

interface Line {
  readonly text: string;
  readonly y: number;
  readonly size: number;
  /** Left and right end. */
  readonly from: number;
  readonly to: number;
}

/** Long names shrink to fit the column above the menu. */
function layOut(p: FilmPen): Line[] {
  return LOGO_LINES.flatMap((text, i) => {
    if (!text) return [];
    const [y, wanted] = i ? [172, 82] : [94, 74];
    const full = p.textWidth(text, wanted, 'display');
    const size = wanted * Math.min(1, WIDTH / full);
    const half = (full * size) / wanted / 2;
    return [{ text, y, size, from: CENTER - half, to: CENTER + half }];
  });
}

/** The name in letters that need to be brushed. */
export function paintLogo(scale: number, cast: Cast): Sprite {
  return paintSprite(BOX.w, BOX.h, scale, (ctx) => {
    ctx.translate(-BOX.x, -BOX.y);
    const p = new FilmPen(ctx);
    const lines = layOut(p);
    for (const { text, y, size } of lines) {
      for (const [drop, color, width] of [
        [6, 'rgba(4,12,16,.55)', 0.24],
        [2, INK, 0.2],
      ] as const) {
        p.text(text, CENTER, y + drop, size, color, { face: 'display', stroke: color, strokeWidth: size * width });
      }
    }
    // The first letter listens.
    const [first] = lines;
    const letter = p.textWidth(first.text.charAt(0), first.size, 'display');
    for (const side of [-1, 1]) {
      const x = first.from + letter * (0.5 + side * 0.27);
      p.at(x, first.y - first.size * 0.68, () => drawPart(ctx, cast.ear), side * 0.24, -side * 0.5, 0.5);
    }
    lines.forEach((line, i) => paintLine(ctx, line, 95 + i));
  });
}

function paintLine(ctx: CanvasRenderingContext2D, { text, y, size, from, to }: Line, seed: number): void {
  const top = y - size * 0.8;
  paintFur(
    ctx,
    {
      box: [from - 8, top - 8, to - from + 16, size + 20],
      shape: (c) => new FilmPen(c).text(text, CENTER, y, size, '#808080', { face: 'display' }),
      tones(m) {
        spot(m, CENTER, top + 6, (to - from) * 0.7, size * 0.4, LIGHT, 0.5);
        spot(m, CENTER, y + 4, (to - from) * 0.7, size * 0.36, DARK, 0.5);
        for (let x = from + 6, i = 0; x < to; x += 13, i++) {
          const reach = size * (0.28 + (i % 3) * 0.07);
          stripe(m, [x, top - 4, x + 2, top + reach * 0.5, x - 2, top + reach], 3.6, '#1c1c1c');
        }
      },
      // Sideways, or the dot of an i grows together with the rest.
      flow: (x) => 0.4 + Math.sin(x * 0.09) * 0.5,
      length: 3.8,
      coarse: 1.5,
    },
    seed,
  );
}

export function drawLogo(p: FilmPen, logo: Sprite, cast: Cast, t: number): void {
  const last = layOut(p).at(-1);
  if (last) {
    p.at(
      last.to - 12,
      last.y - 12,
      () => {
        const sway = Math.sin(t * 1.9);
        drawTail(p.ctx, cast, { x: 0, y: 0, length: 74, from: 0.12, curl: -2.1 + sway * 0.34, fat: 1 });
      },
      0,
      0.9,
    );
  }
  p.ctx.drawImage(logo, BOX.x, BOX.y, BOX.w, BOX.h);
}
