import { TV_TEXT } from '../../../content/tv';
import { BUTTER, LINE, PAPER, WHITE, WOOD } from '../palette';
import type { SketchPen } from '../pen';
import { drawActor, fillScreen, type TvScene } from './scene';

/** Kelas Pak Rumus: an owl, a sum on the board, then the answer. */
export const drawRumus: TvScene = (p, t) => {
  const beat = Math.floor(t / 1.8) % 6;
  const answered = beat % 2 === 1;
  fillScreen(p, '#f8e3c6', '#efc99c');
  p.tile(8, 9, 196, 108, 9, WOOD, LINE, 2.3);
  p.tile(15, 16, 182, 94, 6, '#7bb798', LINE, 1.8);
  const chalk = 'rgba(255,255,255,.75)';
  p.text(TV_TEXT.rumus[Math.floor(beat / 2)][beat % 2], 72, 50, 20, answered ? '#fff0a8' : WHITE, { maxWidth: 108 });
  p.sketch([26, 96, 48, 66, 68, 96, 26, 96], chalk, 2);
  p.arc(94, 84, 10, 0, 6, chalk, 2);
  p.sketch([94, 84, 103, 80], chalk, 2);
  p.tile(30, 116, 26, 6, 2, WHITE, LINE, 1.4);

  drawActor(
    p,
    163,
    82,
    0.52,
    {
      look: { eyes: answered ? 'happy' : 'dot', mouth: 'none', brows: answered ? 'raised' : undefined, nose: false },
      skin: '#ecd5b6',
      turn: -0.3,
      clothes: '#a9c4ea',
      behind: () => {
        for (const side of [-1, 1]) p.blob([side * 22, -32, side * 46, -58, side * 50, -14], '#cba57e', LINE, 2.5);
      },
      front: () => drawOwlFace(p, answered, t),
    },
    t,
  );
  const tip = [116, 62 + Math.sin(t * 3) * 4];
  p.line([140, 116, ...tip], LINE, 5);
  p.line([140, 116, ...tip], BUTTER, 2.4);
  p.round(141, 116, 6, 5.4, '#ecd5b6', LINE, 1.8);
};

function drawOwlFace(p: SketchPen, talking: boolean, t: number): void {
  for (const side of [-1, 1]) p.round(-2.7 + side * 20.4, 10, 18, 17.4, 'rgba(255,255,255,.35)', LINE, 2.4);
  const open = talking ? 3 + Math.abs(Math.sin(t * 12)) * 4 : 0;
  p.blob([-11, 19, -2.6, 14, 6, 19, -2.6, 32 + open], '#ffb45f', LINE, 2.2);
  // The cap of every maths teacher.
  p.blob([-37, -24, -33, -55, 0, -58, 33, -55, 37, -24, 0, -28], '#5d5670', LINE, 2.6);
  p.sketch([-26, -46, 0, -50, 26, -46], '#8c84a4', 2.4);
  p.tile(-14, 52, 24, 13, 3, PAPER, LINE, 1.8);
}
