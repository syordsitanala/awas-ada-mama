import { TV_TEXT } from '../../../content/tv';
import { APRICOT, BUTTER, LINE, PAPER, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawActor, fillScreen, SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';

/** Zoom cuts of one shot, as parts of the loop. */
const CUTS = [0.46, 0.58, 0.7];
const ZOOMS = [0.6, 0.76, 0.95, 1.2];

/** Menantu Tertukar: a duckling who married into a family of hens. Tears, a secret, and three zooms. */
export const drawMenantu: TvScene = (p, t) => {
  const progress = (t % 4.2) / 4.2;
  const shot = CUTS.filter((cut) => progress >= cut).length;
  fillScreen(p, '#ffd3dc', '#c9a3dc');
  for (let i = 0; i < 9; i++) p.oval(8 + i * 25, 26 + Math.sin(i * 2.1) * 14, 9, 9, 'rgba(255,255,255,.4)');
  drawActor(
    p,
    106,
    70,
    ZOOMS[shot],
    {
      look: { eyes: 'teary', mouth: 'none', brows: 'worried', crying: true, lashes: true, nose: false },
      skin: '#fffbe9',
      clothes: '#f58fac',
      behind: () =>
        p.blob([0, -62, 50, -40, 72, 40, 78, 110, -78, 110, -72, 40, -50, -40], 'rgba(255,255,255,.62)', LINE, 1.8),
      front: () => drawBride(p, shot > 0),
    },
    t,
  );
  if (CUTS.some((cut) => progress >= cut && progress < cut + 0.025)) fillScreen(p, 'rgba(255,255,255,.6)');
  p.rect(0, 121, SCREEN_WIDTH, SCREEN_HEIGHT - 121, 'rgba(91,70,80,.86)');
  const { thought, stings } = TV_TEXT.menantu;
  if (shot) p.text(stings[shot - 1], 106, 143, 18, BUTTER, { maxWidth: 196, face: 'display' });
  else p.text(thought, 106, 140, 13, PAPER, { maxWidth: 196 });
};

/** Beak, and strings of jasmine as Javanese brides wear them. */
function drawBride(p: SketchPen, gasp: boolean): void {
  if (gasp) p.blob([-13, 25, 0, 21, 13, 25, 11, 37, 0, 41, -11, 37], '#b9566a', LINE, 2);
  p.blob([-17, 24, 0, 16, 17, 24, 9, 29, 0, 27, -9, 29], APRICOT, LINE, 2.4);
  p.sketch([-44, -22, -24, -38, 0, -43, 24, -38, 44, -22], '#e6b84f', 5);
  for (const [x, y] of [
    [-34, -31],
    [-17, -41],
    [0, -46],
    [17, -41],
    [34, -31],
  ]) {
    p.flower(x, y, 6.6, WHITE, LINE);
  }
  for (let i = 0; i < 4; i++) p.round(50, -8 + i * 13, 4.4, 6, WHITE, LINE, 1.5);
}
