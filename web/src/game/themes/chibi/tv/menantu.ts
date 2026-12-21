import { TV_TEXT } from '../../../content/tv';
import { drawBust } from '../characters/bust';
import { hairTop, starClip, SWEPT } from '../characters/hair';
import { INK, WHITE } from '../palette';
import { fillScreen, verticalFade, type TvScene } from './scene';

const HAIR = '#6b3148';
const front = hairTop(SWEPT, HAIR, starClip);
/** Zoom cuts of one shot, as parts of the loop. */
const CUTS = [0.46, 0.58, 0.7];
const ZOOMS = [1, 1.28, 1.6, 2];

/** Menantu Tertukar: tears, a secret, and three zooms with a musical sting. */
export const drawMenantu: TvScene = (p, t) => {
  const progress = (t % 4.2) / 4.2;
  const shot = CUTS.filter((cut) => progress >= cut).length;

  fillScreen(p, verticalFade(p, '#ffc6d0', '#a8608f'));
  for (let i = 0; i < 8; i++) p.oval(12 + i * 27, 24 + Math.sin(i * 2.1) * 12, 10, 10, 'rgba(255,245,200,.4)');
  p.at(
    106,
    70,
    () =>
      drawBust(p, 0, 0, 32, '#7fd1c7', t, {
        behind: (r) => p.box(-r * 1.22, -r * 0.9, r * 2.44, r * 3, r * 0.8, HAIR, INK, Math.max(1.5, r * 0.07)),
        eye: 'cry',
        tears: true,
        mouth: shot ? 'o' : 'wave',
        mouthSize: 0.2,
        brow: 'up',
        blush: 0.55,
        iris: '#7a4a86',
        irisLight: '#ffc8ee',
        front,
      }),
    0,
    ZOOMS[shot],
  );
  if (CUTS.some((cut) => progress >= cut && progress < cut + 0.025)) fillScreen(p, 'rgba(255,255,255,.55)');

  p.rect(0, 121, 212, 29, 'rgba(59,36,64,.88)');
  const { thought, stings } = TV_TEXT.menantu;
  if (shot) p.text(stings[shot - 1], 106, 142, 16, '#ffe14d', { maxWidth: 196, face: 'display' });
  else p.text(thought, 106, 140, 13.5, WHITE, { maxWidth: 196 });
};
