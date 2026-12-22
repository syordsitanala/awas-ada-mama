import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import type { FilmPen } from '../pen';
import { drawPart } from '../parts';
import { caption, drawActor, fillScreen, SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';

/** Zoom cuts of one shot, as parts of the loop. */
const CUTS = [0.46, 0.58, 0.7];
const SHOTS = [
  { x: 106, y: 62, size: 0.62 },
  { x: 106, y: 66, size: 0.84 },
  { x: 106, y: 70, size: 1.12 },
  { x: 106, y: 78, size: 1.62 },
] as const;

/** Menantu Tertukar: three zooms on a face that shows nothing. The tears come out of a dropper. */
export const drawMenantu: TvScene = (p, cast, t) => {
  const progress = (t % 4.2) / 4.2;
  const shot = CUTS.filter((cut) => progress >= cut).length;
  const { x, y, size } = SHOTS[shot];
  fillScreen(p, '#e87fa6', '#7c3d74');
  for (let i = 0; i < 12; i++) {
    p.bokeh(12 + ((i * 53) % 200), 16 + ((i * 37) % 96), 7 + (i % 4) * 3, i % 2 ? '#ffd9e6' : '#ffd08a', 0.4);
  }
  const zoom = size * (1 + (shot ? 0 : progress * 0.12));
  drawActor(
    p,
    cast,
    x,
    y,
    zoom,
    {
      top: cast.dress,
      ...{ arm: cast.dressArm, left: [-21, 90], right: [21, 93] },
      head: { open: 0.8, pupil: 0.5, brow: -0.2, lookX: shot % 2 ? 0.7 : 0, earL: 0.35, earR: 0.35 },
      options: { wig: cast.tiara, over: () => drawTears(p, t) },
      behind: () => drawPart(p.ctx, cast.veil),
    },
    t,
  );
  if (shot < 2) drawDropper(p, x + 25 * zoom, y + 6 * zoom, t);
  if (CUTS.some((cut) => progress >= cut && progress < cut + 0.025)) fillScreen(p, 'rgba(255,255,255,.7)');
  const { thought, stings } = TV_TEXT.menantu;
  if (!shot) {
    caption(p, thought, 12.5);
    return;
  }
  p.rect(0, SCREEN_HEIGHT - 27, SCREEN_WIDTH, 27, 'rgba(6,16,20,.72)');
  p.shout(stings[shot - 1], 106, 143, 17, '#ffe14a', 196);
};

function drawTears(p: FilmPen, t: number): void {
  for (const side of [-1, 1]) {
    const fall = mod(t * 0.9 + (side > 0 ? 0 : 0.5), 1);
    p.oval(side * 26, 4 + fall * 40, 3, 4.6, `rgba(190,232,255,${1 - fall * 0.7})`);
    p.oval(side * 26 - 0.8, 2.6 + fall * 40, 1, 1.4, '#fff');
  }
}

/** Held by somebody who should be out of the picture. */
function drawDropper(p: FilmPen, x: number, y: number, t: number): void {
  const squeeze = mod(t * 0.9, 1) < 0.2 ? 0.8 : 1;
  p.at(
    x + 5,
    y - 6,
    () => {
      p.poly([-1.6, 0, 1.6, 0, 3, -14, -3, -14], 'rgba(235,250,255,.85)');
      p.box(-4, -34, 8, 21, 3, 'rgba(214,240,250,.9)');
      p.box(-3, -27, 6, 13, 2, '#8fd2f5');
      p.box(-5 * squeeze, -52, 10 * squeeze, 19, 5, '#d7342b');
      p.oval(-1.6, -46, 1.4, 4, 'rgba(255,255,255,.6)');
    },
    0.42,
  );
}
