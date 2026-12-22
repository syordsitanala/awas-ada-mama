import { TV_TEXT } from '../../../content/tv';
import { onTwos } from '../../../render/pose';
import type { Troupe } from '../characters/cat';
import type { Part } from '../parts';
import type { FilmPen } from '../pen';
import { caption, drawActor, fillScreen, type TvScene } from './scene';

const LAMPS = ['#ffd27a', '#ff9a4a', '#a8e08a', '#ffe9b8'];

/** Gosip Tetangga: two neighbours over the vegetable cart, and a man who has heard it all before. */
export const drawGosip: TvScene = (p, cast, t) => {
  const turn = Math.floor(t / 1.7) % 4;
  const leftTalks = turn % 2 === 0;
  fillScreen(p, '#6b8f4f', '#c98a3c');
  for (let i = 0; i < 16; i++) p.bokeh((i * 47) % 216, 8 + ((i * 29) % 66), 6 + (i % 4) * 3, LAMPS[i % 4], 0.42);
  // The vendor wears his good jacket.
  drawActor(
    p,
    cast,
    106,
    54,
    0.36,
    {
      ...{ top: cast.jacket, arm: cast.jacketArm, left: [-40, 134], right: [40, 134] },
      head: { lookX: leftTalks ? -1 : 1, open: 0.55, turn: leftTalks ? -0.3 : 0.3 },
    },
    t,
  );
  drawNeighbour(p, cast, 1, leftTalks, { wig: cast.curlers, top: cast.gown, arm: cast.gownArm }, t);
  drawNeighbour(p, cast, -1, !leftTalks, { wig: cast.bob, top: cast.blouse, arm: cast.blouseArm }, t);
  drawCart(p);
  caption(p, TV_TEXT.gosip.lines[turn]);
};

interface Outfit {
  readonly wig: Part;
  readonly top: Part;
  readonly arm: Part;
}

/** `side` is where she looks: 1 for the one on the left. The mouth does not move. The head and a paw do the talking. */
function drawNeighbour(p: FilmPen, cast: Troupe, side: number, talks: boolean, outfit: Outfit, t: number): void {
  const beat = onTwos(t);
  const nod = talks ? Math.abs(Math.sin(beat * 9)) : 0;
  const { wig, top, arm } = outfit;
  // Behind the paw it stays a secret.
  const near = [side * (talks ? 70 : 30), talks ? 14 : 96] as const;
  const far = [side * -44, 134] as const;
  drawActor(
    p,
    cast,
    side > 0 ? 44 + nod * 4 : 168 - nod * 4,
    64 - nod * 3,
    0.52,
    {
      ...{ top, arm, left: side > 0 ? far : near, right: side > 0 ? near : far },
      tilt: side * (talks ? 0.1 : -0.04),
      head: talks
        ? { turn: side * 0.8, lookX: side * 0.9, open: 0.55, pupil: 0.25, brow: 0.5 }
        : { turn: side * 0.8, lookX: side, open: 1.25, pupil: 1, brow: 0, earL: -0.1, earR: -0.1 },
      options: { wig },
    },
    t,
  );
}

function drawCart(p: FilmPen): void {
  const vegetable = (x: number, y: number, r: number, light: string, dark: string) => {
    const skin = p.ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r);
    skin.addColorStop(0, light);
    skin.addColorStop(1, dark);
    p.oval(x, y, r, r * 0.9, skin);
  };
  vegetable(80, 100, 11, '#d6f2a0', '#5b9a3c');
  vegetable(99, 102, 8, '#ff9a7a', '#c02a1c');
  vegetable(113, 103, 7.6, '#ff9a7a', '#c02a1c');
  vegetable(133, 100, 11, '#b48ad8', '#5a2f86');
  p.poly([102, 108, 106, 86, 111, 108], '#ff9a3c');
  p.poly([116, 108, 122, 88, 126, 108], '#ff9a3c');
  p.box(62, 105, 88, 22, 3, '#2f7d64');
  p.box(62, 105, 88, 5, 2.5, '#6fc2a0');
  p.text(TV_TEXT.gosip.cart, 106, 123, 13.5, '#fff3dc');
}
