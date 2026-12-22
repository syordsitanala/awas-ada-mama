import { paintCloth, paintStitches } from '../cloth';
import { paintFur } from '../fur';
import { paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot, stripe } from '../soft';
import { NAVY } from './clothes';

/** Everything tucked in. The head goes over the left end. The origin is the middle of the underside. */
export function paintLoaf(density: number): Part {
  return paintPart([-86, -100, 204, 108], density, (ctx) => {
    paintFur(
      ctx,
      {
        box: [30, -92, 80, 97],
        shape(c) {
          c.moveTo(34, -84);
          c.bezierCurveTo(68, -90, 100, -66, 106, -32);
          c.bezierCurveTo(109, -12, 100, 2, 80, 2);
          c.lineTo(34, 2);
          c.closePath();
        },
        tones(m) {
          spot(m, 66, -66, 40, 28, LIGHT, 0.34);
          for (const [x, y] of [
            [70, -86],
            [86, -74],
            [98, -56],
          ]) {
            stripe(m, [x, y, x + 12, y + 28, x + 4, y + 52], 5, '#1c1c1c');
          }
          spot(m, 84, -22, 24, 22, LIGHT, 0.3);
          spot(m, 74, 6, 56, 18, DARK, 0.6);
          spot(m, 62, -40, 16, 50, DARK, 0.4);
        },
        flow: (x) => 0.2 + ((x - 34) / 72) * 1.1,
        length: 4.6,
      },
      66,
    );
    const hem = (c: CanvasRenderingContext2D, x: number) => c.bezierCurveTo(x + 13, -58, x + 14, -26, x + 4, 2);
    paintCloth(
      ctx,
      {
        box: [-84, -96, 164, 100],
        color: NAVY,
        weave: 1,
        folds: [
          [[54, -82, 30, -58, 40, -4], 6],
          [[24, -90, 2, -60, 14, -6], 6],
          [[62, -30, 40, -18, 10, -10], 5],
        ],
        pattern: (c) => spot(c, 30, -66, 44, 26, LIGHT, 0.24),
        shape(c) {
          c.moveTo(-78, 2);
          c.bezierCurveTo(-82, -44, -50, -86, 6, -91);
          c.bezierCurveTo(30, -93, 48, -91, 62, -86);
          hem(c, 62);
          c.closePath();
        },
      },
      79,
    );
    paintStitches(
      ctx,
      (c) => {
        c.moveTo(57, -85);
        hem(c, 57);
      },
      'rgba(20,28,44,.6)',
    );
  });
}
