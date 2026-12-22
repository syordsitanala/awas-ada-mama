import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import type { Troupe } from '../characters/cat';
import { AMBER } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawActor, fillScreen, type TvScene } from './scene';

/** Pendekar Naga: a hero with a fan in his hair, on a very long cat with a paper mask. */
export const drawNaga: TvScene = (p, cast, t) => {
  const beat = onTwos(t);
  const lift = Math.sin(beat * 3) * 4;
  const spine = (x: number) => 102 + lift + Math.sin(x * 0.045 - beat * 4) * 8;
  fillScreen(p, '#f2c56a', '#4f8f7c');
  for (let i = 0; i < 5; i++) drawMountain(p, mod(i * 74 - t * 26, 370) - 90, 84 + ((i * 37) % 26), i % 2 === 0);
  const head = [172, spine(172) - 10] as const;
  for (const [x, y] of [[40, spine(40)], [106, spine(106)], head]) {
    p.line([x, 0, x, y - 8], 'rgba(30,24,16,.55)', 1);
  }
  for (const x of [34, 134, 22, 122]) {
    p.at(x, spine(x) + 6, () => drawPart(p.ctx, cast.forearm), Math.sin(beat * 6 + x) * 0.5, 0.56);
  }
  for (let x = -12, i = 0; x < 160; x += 11, i++) {
    p.at(x, spine(x), () => drawPart(p.ctx, i % 3 === 1 ? cast.tailStripe : cast.tail), 0, 1.15, 1.35);
  }
  drawHero(p, cast, 82, spine(82) - 52, t);
  p.at(head[0], head[1], () => drawPaperDragon(p, cast), Math.sin(beat * 3.4) * 0.08);
  drawFan(p, t);
  if (t % 2.4 < 1.3) p.shout(TV_TEXT.naga, 146, 27, 18, AMBER, 118);
};

function drawMountain(p: FilmPen, x: number, top: number, near: boolean): void {
  p.path(
    (c) => {
      c.moveTo(x - 8, 156);
      c.bezierCurveTo(x + 14, top + 30, x + 26, top, x + 44, top);
      c.bezierCurveTo(x + 62, top, x + 74, top + 30, x + 96, 156);
    },
    near ? '#3f7f73' : '#7fae8c',
  );
}

function drawHero(p: FilmPen, cast: Troupe, x: number, y: number, t: number): void {
  const beat = onTwos(t);
  const blow = Math.sin(beat * 7) * 0.07;
  const swing = Math.sin(beat * 5);
  drawActor(
    p,
    cast,
    x,
    y,
    0.44,
    {
      top: cast.robe,
      arm: cast.robeArm,
      left: [-46, 116],
      right: [92, 74 - swing * 10],
      holds: () => p.at(0, 0, () => drawSword(p), -0.75 + swing * 0.25),
      head: { turn: 0.4, lookX: 0.6, open: 0.6, brow: 0.8 },
      options: { wig: cast.topknot },
      behind: () => p.at(0, -8, () => drawPart(p.ctx, cast.mane), blow, 0.86),
    },
    t,
  );
}

/** Tin foil. The origin is the grip. */
function drawSword(p: FilmPen): void {
  p.rect(10, -3.6, 80, 7.2, '#e9f2f4');
  p.rect(10, 0.8, 80, 2.8, '#8fa6ae');
  p.box(7, -13, 8, 26, 3, '#e6b84f');
  p.box(-16, -5, 24, 10, 4, '#7a2a1c');
}

/** Coloured paper, two table tennis balls and a rubber band. The ears are real. */
function drawPaperDragon(p: FilmPen, cast: Troupe): void {
  for (const side of [-1, 1]) p.at(side * 11, -15, () => drawPart(p.ctx, cast.ear), side * 0.3, -side * 0.42, 0.42);
  p.oval(0, 0, 27, 21, '#c9361f');
  p.oval(0, 1, 23, 17, '#2f8f5a');
  p.oval(10, 7, 17, 11, '#4fb574');
  p.poly([-16, -14, -10, -30, -4, -16], '#ffd257');
  p.poly([4, -17, 11, -32, 16, -13], '#ffd257');
  for (const x of [-7, 11]) {
    p.oval(x, -5, 7, 7, '#fff');
    p.oval(x + 2, -4, 2.8, 2.8, '#101418');
  }
  for (const x of [16, 22]) p.oval(x, 4, 1.6, 2, '#14402a');
  p.poly([2, 14, 6, 20, 10, 14, 14, 20, 18, 14, 22, 18, 25, 11, 10, 16], '#fffdf4');
  p.curve([22, 10, 36, 14, 38, 2], '#ffb545', 2.4);
}

/** All the wind in this film. */
function drawFan(p: FilmPen, t: number): void {
  p.at(200, 132, () => {
    p.line([2, 6, 5, 30], '#20303a', 5);
    p.oval(0, 0, 19, 19, 'rgba(200,226,232,.4)', '#dfeaea', 2);
    for (let i = 0; i < 3; i++) {
      const angle = t * 21 + (i * Math.PI * 2) / 3;
      p.oval(Math.cos(angle) * 8, Math.sin(angle) * 8, 9, 5, 'rgba(120,196,214,.75)', null, 0, angle);
    }
    p.oval(0, 0, 4, 4, '#dfeaea');
  });
}
