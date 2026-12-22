import { TV_TEXT } from '../../../content/tv';
import { clamp, smooth } from '../../../render/math';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import type { Troupe } from '../characters/cat';
import { drawActor, fillScreen, type TvScene } from './scene';

/** Kelas Pak Rumus: a sum, then the answer, and all the while his paw pushes the chalk off the ledge. */
export const drawRumus: TvScene = (p, cast, t) => {
  const beat = Math.floor(t / 1.8) % 6;
  const answered = beat % 2 === 1;
  fillScreen(p, '#c9b287', '#8a6a42');
  p.box(6, 8, 200, 98, 4, '#6b4220');
  p.box(11, 13, 190, 88, 2, '#1f5b46');
  p.glow(70, 40, 90, '#8fe0b0', 0.24);
  const sum = TV_TEXT.rumus[Math.floor(beat / 2)][beat % 2];
  p.text(sum, 72, 50, 21, answered ? '#ffe98a' : '#f4fff6', { maxWidth: 112 });
  const chalk = 'rgba(240,255,246,.6)';
  p.line([24, 88, 40, 64, 56, 88, 24, 88], chalk, 1.6);
  p.arc(82, 77, 10, 0, 6.2, chalk, 1.6);
  p.rect(6, 104, 200, 7, '#a26b38');
  p.rect(6, 111, 200, 3, 'rgba(0,0,0,.3)');
  drawChalk(p, cast, (t % 3.6) / 3.6);
  drawActor(
    p,
    cast,
    163,
    70,
    0.56,
    {
      top: cast.uniform,
      tilt: answered ? 0.05 : -0.04,
      head: { turn: -0.35, lookX: -0.7, lookY: answered ? 0.7 : 0, open: 0.72 },
      options: {
        wig: cast.bald,
        over: () => {
          drawPart(p.ctx, cast.glasses);
          drawPart(p.ctx, cast.moustache);
        },
      },
    },
    t,
  );
};

/** He never even looks at it. `phase` runs from 0 to 1. */
function drawChalk(p: FilmPen, cast: Troupe, phase: number): void {
  const push = smooth(clamp((phase - 0.2) / 0.5, 0, 1));
  const paw = 116 - push * 78;
  const fall = clamp((phase - 0.7) / 0.14, 0, 1);
  p.at(paw + 34, 101, () => drawPart(p.ctx, cast.forearm), Math.PI / 2, 0.62);
  if (fall < 1)
    p.at(paw - 11 - fall * 9, 101 + fall * fall * 60, () => p.box(-7, -2.4, 14, 4.8, 2, '#fffef2'), -fall * 4);
}
