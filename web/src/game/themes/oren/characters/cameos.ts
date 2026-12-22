import { KID_SAYS } from '../../../content/dialogue';
import { mod, TAU } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { AMBER } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawHead, HEAD_REST, type Cast } from './cat';
import { drawArm, drawTail } from './limbs';

/** The kid away from the table: on the way home, fast asleep, and very sorry. */

/** Seconds for a left and a right step. Slow motion, of course. */
const STEPS = 1.7;

/** Straight at the camera. The origin is the ground between the feet. */
export function drawStrut(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const phase = (onTwos(t) / STEPS) * TAU;
  const swing = Math.sin(phase);
  const bounce = Math.abs(Math.cos(phase));
  const sleeves = { sleeve: cast.shirtSleeve, forearm: cast.forearm };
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
        p.curve([side * 31, -176, side * 49, -148, side * 53, -104], '#4c2c78', 13);
        p.curve([side * 30, -176, side * 48, -148, side * 52, -104], '#8d62c4', 9);
      }
      const head = { ...HEAD_REST, open: 0.66, brow: 0.5, wigY: -bounce * 4, wigTilt: -swing * 0.03 };
      if (mod(onTwos(t), 5.2) < 0.13) head.open = 0.05;
      // A cat's head stays where it is. The body has to follow.
      p.at(-swing * 4, -215 + bounce * 4, () => drawHead(ctx, cast, head, { wig: cast.bowlCut }), -swing * 0.03);
      for (const side of [-1, 1]) {
        const near = Math.max(0, -side * swing);
        drawArm(ctx, sleeves, side, [side * 52, -156], [side * (70 - near * 22), -92 - near * 22]);
      }
    },
    swing * 0.035,
  );
}

/** Fast asleep in the shape of a loaf. The origin is the middle of the underside. */
export function drawLoaf(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const breath = Math.sin(t * 1.5);
  p.oval(0, 0, 104, 9, 'rgba(4,14,18,.55)');
  p.at(18, -62 - breath * 1.6, () => drawPart(ctx, cast.shirt), 0, 1.3, 0.57 + breath * 0.014);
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
  drawTail(p.ctx, cast, { x: 38, y: -12, length: 140, from: 0.95, curl: 1.3 + sway * 0.34, fat: 1.05 });
}

/** The cone of shame. The origin is the bottom of the body. */
export function drawSorry(p: FilmPen, cast: Cast, t: number): void {
  const { ctx } = p;
  const beat = onTwos(t);
  const sob = Math.sin(beat * 5) * 1.2;
  p.oval(0, 4, 100, 13, 'rgba(4,12,16,.6)');
  drawTail(ctx, cast, { x: -46, y: -8, length: 104, from: -3.05, curl: -0.25, fat: 1 });
  p.at(0, -104, () => drawPart(ctx, cast.shirt));
  for (const side of [-1, 1]) p.at(side * 34, 2, () => drawPart(ctx, cast.foot));
  p.at(
    0,
    -146 + sob,
    () => {
      drawConeOfShame(p);
      const look = { open: 1.12, pupil: 1, lookX: -0.55, lookY: -0.35, brow: -0.9 };
      const head = { ...HEAD_REST, ...look, turn: -0.2, earL: 0.85, earR: 0.85, wigY: 7 };
      if (mod(beat, 3.1) < 0.13) head.open = 0.05;
      drawHead(ctx, cast, head, { wig: cast.bowlCut });
      drawConeFront(p);
    },
    0.03,
  );
  const sleeves = { sleeve: cast.shirtSleeve, forearm: cast.forearm };
  for (const side of [-1, 1]) drawArm(ctx, sleeves, side, [side * 50, -70], [side * 14, -16]);
  p.at(6, -276 + Math.sin(t * 3) * 1.6, () => p.shout(KID_SAYS.sorry, 0, 0, 26, AMBER), -0.04);
}

/** The inside, and the outside that runs down to the collar. */
function drawConeOfShame(p: FilmPen): void {
  const { ctx } = p;
  const outside = ctx.createLinearGradient(-110, 0, 110, 0);
  outside.addColorStop(0, 'rgba(226,240,240,.94)');
  outside.addColorStop(0.45, 'rgba(178,204,206,.92)');
  outside.addColorStop(1, 'rgba(96,130,136,.94)');
  p.path((c) => {
    c.moveTo(-117, -6);
    c.quadraticCurveTo(-96, 74, -44, 112);
    c.quadraticCurveTo(0, 124, 44, 112);
    c.quadraticCurveTo(96, 74, 117, -6);
  }, outside);
  for (const x of [-58, -20, 22, 62]) p.line([x * 1.5, 40, x * 0.66, 113], 'rgba(255,255,255,.3)', 1.6);
  const inside = ctx.createRadialGradient(0, 26, 16, 0, -10, 118);
  inside.addColorStop(0, '#5d8489');
  inside.addColorStop(0.72, '#b4cfd0');
  inside.addColorStop(1, '#e9f4f2');
  p.oval(0, -10, 118, 97, inside);
  for (const angle of [-2.8, -2.2, -1.57, -0.94, -0.34]) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    p.line([cos * 50, sin * 40, cos * 115, sin * 94 - 10], 'rgba(255,255,255,.4)', 1.6);
  }
}

function drawConeFront(p: FilmPen): void {
  p.oval(0, -10, 118, 97, null, '#fbfffe', 5);
  p.oval(0, -10, 113, 92, null, 'rgba(20,60,70,.24)', 2);
  // Held together with tape.
  p.at(62, 74, () => p.box(-17, -8, 34, 16, 2, '#f3d58c'), -0.62);
}
