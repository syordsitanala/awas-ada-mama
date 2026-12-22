import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { drawPart } from '../parts';
import { drawActor, fillScreen, type TvScene } from './scene';

/** Pocong Curhat: a ghost who only wants to talk, wrapped by somebody who was in a hurry. */
export const drawPocong: TvScene = (p, cast, t) => {
  const beat = onTwos(t);
  const hop = Math.abs(Math.sin(beat * 3));
  fillScreen(p, '#1b1740', '#5a4f9a');
  p.glow(168, 34, 60, '#e6e2ff', 0.7);
  p.oval(168, 34, 19, 19, '#fdf8e6');
  p.oval(161, 30, 4, 3, 'rgba(180,176,200,.5)');
  p.oval(173, 40, 5, 4, 'rgba(180,176,200,.5)');
  p.path((c) => {
    c.moveTo(0, 124);
    c.quadraticCurveTo(110, 104, 212, 122);
    c.lineTo(212, 150);
    c.lineTo(0, 150);
  }, '#1a2a3a');
  for (const [x, y, tilt] of [
    [146, 118, -0.08],
    [184, 122, 0.12],
    [24, 122, 0.06],
  ]) {
    p.at(
      x,
      y,
      () => {
        p.box(-10, -28, 20, 32, 9, '#66718a');
        p.box(-10, -28, 6, 32, 5, '#8f9ab2');
        // Held up from behind, like everything in this studio.
        p.line([4, -18, 12, 6], '#c49a5c', 2.4);
      },
      tilt,
    );
  }
  // Smoke from a bucket.
  for (let i = 0; i < 6; i++) {
    const x = mod(i * 46 + t * 12, 290) - 40;
    p.glow(x, 134 + (i % 2) * 6, 38, '#cfd2f5', 0.3);
  }
  p.oval(78, 138, 26 * (1 - 0.35 * hop), 4.4, 'rgba(6,8,20,.5)');
  p.at(
    78,
    138 - hop * 20,
    () => {
      drawActor(
        p,
        cast,
        0,
        -94,
        0.47,
        {
          head: { open: 0.62, pupil: 0.6, brow: -0.6, lookX: 0.4, lookY: 0.2 },
          options: { earless: true },
          front: () => drawPart(p.ctx, cast.shroud),
        },
        t,
      );
    },
    Math.sin(beat * 3) * 0.06,
  );
  p.subtitle(TV_TEXT.pocong[Math.floor(t / 2.4) % 3], 148, 84, 12.5, 104);
};
