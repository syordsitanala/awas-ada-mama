import { KID_SAYS } from '../../../content/dialogue';
import { mod, TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { AMBER } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawArm, type Half } from './arms';
import { drawHead, HEAD_REST, type Cast } from './cat';
import { drawConeBack, drawConeFront } from './cone';
import { drawTail } from './limbs';
import { NECK_Y } from './sitting';

/** The kid away from the table: on the way home, fast asleep, and very sorry. */

/** Seconds for a left and a right step. Slow motion, of course. */
const STEPS = 1.7;

/** Straight at the camera. The origin is the ground between the feet. */
export function drawStrut(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const phase = (onTwos(t) / STEPS) * TAU;
  const swing = Math.sin(phase);
  const bounce = Math.abs(Math.cos(phase));
  p.oval(0, 6, 96, 15, 'rgba(8,20,24,.55)');
  p.at(
    swing * 6,
    -bounce * 7,
    () => {
      drawTail(ctx, cast, { x: -52, y: -82, length: 128, from: -2.8, curl: 1.7 + swing * 0.35, fat: 1.1 });
      p.box(-76, -178, 152, 98, 26, '#5d3a8c');
      // The leg that comes towards the camera is drawn last.
      for (const side of swing > 0 ? [-1, 1] : [1, -1]) {
        const forward = side * swing;
        const near = Math.max(0, forward);
        p.at(
          side * 30 - side * near * 7,
          -72,
          () => {
            p.at(0, 70, () => drawPart(ctx, cast.foot), 0, 0.96 + near * 0.22);
            drawPart(ctx, cast.leg);
          },
          0,
          1 + forward * 0.08,
          1 + forward * 0.1,
        );
      }
      p.at(0, -176, () => drawPart(ctx, cast.shirt), 0, 1, 1);
      for (const side of [-1, 1]) {
        p.curve([side * 30, -176, side * 40, -132, side * 66, -112], '#4c2c78', 13);
        p.curve([side * 29, -176, side * 39, -132, side * 66, -112], '#8d62c4', 9);
      }
      const arms = (half: Half) => {
        for (const side of [-1, 1]) {
          const near = Math.max(0, -side * swing);
          drawArm(ctx, cast.shirtArm, half, side, [side * 46, -150], [side * (70 - near * 22), -92 - near * 22]);
        }
      };
      arms('upper');
      const head = { ...HEAD_REST, open: 0.66, brow: 0.5, wigY: -bounce * 4, wigTilt: -swing * 0.03 };
      if (mod(onTwos(t), 5.2) < 0.13) head.open = 0.05;
      // A cat's head stays where it is. The body has to follow.
      p.at(-swing * 4, -215 + bounce * 4, () => drawHead(ctx, cast, head, { wig: cast.bowlCut }), -swing * 0.03);
      arms('lower');
    },
    swing * 0.035,
  );
}

/** Fast asleep in the shape of a loaf. The origin is the middle of the underside. */
export function drawLoaf(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const breath = Math.sin(t * 1.5);
  p.oval(0, 0, 104, 9, 'rgba(4,14,18,.55)');
  p.at(0, 0, () => drawPart(ctx, cast.loaf), 0, 1, 1 + breath * 0.014);
  for (const side of [-1, 1]) p.at(side * 30 - 38, -5, () => drawPart(ctx, cast.foot), 0, 0.92);
  const head = { ...HEAD_REST, open: 0.05, earL: 0.35, earR: 0.12, wigX: -4, wigY: 5, wigTilt: -0.06 };
  p.at(
    -38,
    -60 - breath * 1.4,
    () => {
      drawHead(ctx, cast, head, { wig: cast.bowlCut });
      // Sound asleep.
      const r = 9 + breath * 6;
      p.oval(8 + r * 0.8, 13 + r * 0.7, r, r, 'rgba(196,232,240,.42)', 'rgba(240,252,255,.8)', 1.2);
      p.oval(5 + r * 0.6, 10 + r * 0.4, r * 0.24, r * 0.32, 'rgba(255,255,255,.9)', null, 0, 0.5);
    },
    -0.09,
  );
}

/** The tail hangs over the edge, in front of the best part of the film. */
export function drawLoafTail(p: FilmPen, cast: Cast, t: number): void {
  const sway = Math.sin(onTwos(t) * 1.3);
  drawTail(p.ctx, cast, { x: 96, y: -14, length: 136, from: 2.75, curl: -1.25 + sway * 0.3, fat: 1.05 });
}

/** Sitting up straight in the cone of shame. The origin is the ground between the paws. */
export function drawSorry(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const beat = onTwos(t);
  const sob = Math.sin(beat * 5);
  p.oval(0, 6, 104, 13, 'rgba(4,12,16,.6)');
  drawTail(ctx, cast, { x: -60, y: -8, length: 100, from: -3.05, curl: -0.25, fat: 1 });
  p.at(0, 0, () => drawPart(ctx, cast.sitting), 0, 1, 1 + sob * 0.004);
  p.at(
    0,
    NECK_Y - 42 + sob * 1.2,
    () => {
      drawConeBack(p);
      const look = { open: 1.12, pupil: 1, lookX: -0.55, lookY: -0.35, brow: -0.9 };
      const head = { ...HEAD_REST, ...look, turn: -0.2, earL: 0.85, earR: 0.85, wigY: 7 };
      if (mod(beat, 3.1) < 0.13) head.open = 0.05;
      drawHead(ctx, cast, head, { wig: cast.bowlCut });
      drawConeFront(p);
    },
    0.03,
  );
  p.at(6, -320 + Math.sin(t * 3) * 1.6, () => p.shout(KID_SAYS.sorry, 0, 0, 26, AMBER), -0.04);
}
