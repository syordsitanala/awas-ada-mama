import { TAU } from '../../../render/math';
import type { Shape } from '../brush';
import { AMBER, CREAM, LINE } from '../palette';
import type { CelPen } from '../pen';

const FUR = '#dd9444';
const FUR_SHADE = '#b06a34';
const STRIPE = '#99552e';
const WHITE_FUR = '#f7ead0';
const SUIT = '#35577a';
const SUIT_SHADE = '#263f60';
const CAPE = '#2f6f6d';
const CAPE_SHADE = '#1f4a52';

export interface KaptenPose {
  /** 1 fills his cape with wind. */
  readonly gust: number;
  /** Looks back over his shoulder with a wide open mouth. */
  readonly alarmed: boolean;
  readonly tilt?: number;
}

/** Kapten Kucing stands with his feet at the origin. */
export function drawKapten(p: CelPen, t: number, { gust, alarmed, tilt = 0 }: KaptenPose): void {
  p.at(
    0,
    0,
    () => {
      drawCape(p, t, gust);
      const tail = Math.sin(t * 5) * 5;
      p.curve([-8, -14, -26, -10 + tail, -27, -28 + tail], LINE, 7);
      p.curve([-8, -14, -26, -10 + tail, -27, -28 + tail], FUR, 4.4);
      for (const side of [-1, 1]) {
        p.box(side * 7 - 4.5, -12, 9, 12, 3, FUR, LINE, 1.5);
        p.box(side * 7 - 5, -5, 12, 6, 2.6, '#6b4630', LINE, 1.5);
      }
      const body: Shape = (c) => c.ellipse(0, -23, 13, 16, 0, 0, TAU);
      p.cel(body, SUIT, SUIT_SHADE, (c) => c.ellipse(-9, -20, 11, 20, 0, 0, TAU), 1.7);
      p.star(1, -25, 6, AMBER, LINE, 1, 0.1);
      p.line([-12, -14, 12, -14], '#6b4630', 3);
      drawKaptenArms(p, t, alarmed);
      p.at(0, -51, () => drawKaptenHead(p, t, alarmed), Math.sin(t * 2.6) * 0.05);
    },
    tilt,
  );
}

function drawCape(p: CelPen, t: number, gust: number): void {
  const wave = Math.sin(t * 9) * (3 + gust * 4);
  const far = 34 + gust * 22;
  p.cel(
    (c) => {
      c.moveTo(-6, -38);
      c.bezierCurveTo(-22, -42 - wave * 0.4, -far * 0.8, -36 + wave, -far, -26 - wave);
      c.quadraticCurveTo(-far + 6, -14 + wave, -far + 2, -4 - wave * 0.6);
      c.bezierCurveTo(-far * 0.6, -4 + wave, -18, -10, 4, -14);
      c.lineTo(8, -38);
      c.closePath();
    },
    CAPE,
    CAPE_SHADE,
    (c) => {
      c.moveTo(-far - 10, -18 + wave);
      c.quadraticCurveTo(-far * 0.4, -26 - wave, 8, -24);
      c.lineTo(8, 10);
      c.lineTo(-far - 10, 10);
      c.closePath();
    },
    1.7,
  );
}

function drawKaptenArms(p: CelPen, t: number, alarmed: boolean): void {
  const paw = (x: number, y: number) => p.oval(x, y, 5, 5, WHITE_FUR, LINE, 1.4);
  const arm = (points: readonly [number, number, number, number, number, number]) => {
    p.curve(points, LINE, 9);
    p.curve(points, FUR, 6);
  };
  if (alarmed) {
    const flail = Math.sin(t * 16) * 5;
    arm([-9, -32, -20, -40, -21, -52 + flail]);
    paw(-21, -54 + flail);
    arm([9, -32, 21, -38, 23, -50 - flail]);
    paw(23, -52 - flail);
  } else {
    arm([-9, -32, -19, -26, -13, -18]);
    paw(-13, -18);
    arm([9, -32, 22, -34, 26, -44]);
    paw(27, -46);
  }
}

/** The origin is the middle of the head. */
export function drawKaptenHead(p: CelPen, t: number, alarmed: boolean): void {
  const { ctx } = p;
  for (const side of [-1, 1]) {
    p.cel(
      (c) => {
        c.moveTo(side * 19, -4);
        c.lineTo(side * 18, -25);
        c.quadraticCurveTo(side * 9, -22, side * 4, -14);
        c.closePath();
      },
      FUR,
      FUR_SHADE,
      (c) => c.rect(-22, -30, 10, 30),
      1.6,
    );
    p.poly([side * 16, -10, side * 15.6, -20, side * 9, -15], '#e0a08a');
  }
  const head: Shape = (c) => {
    c.moveTo(-22, 0);
    c.bezierCurveTo(-23, -20, 23, -20, 22, 0);
    c.bezierCurveTo(23, 14, 10, 18, 0, 18);
    c.bezierCurveTo(-10, 18, -23, 14, -22, 0);
    c.closePath();
  };
  p.cel(head, FUR, FUR_SHADE, (c) => c.ellipse(-20, 4, 12, 24, 0, 0, TAU), 0);
  ctx.save();
  ctx.beginPath();
  head(ctx);
  ctx.clip();
  p.oval(2, 13, 13, 9, WHITE_FUR);
  for (const x of [-6, 0, 6]) p.line([x, -18, x * 0.8, -10], STRIPE, 2.6);
  p.path((c) => {
    c.moveTo(-24, -7);
    c.quadraticCurveTo(0, -13, 24, -7);
    c.lineTo(23, 4);
    c.quadraticCurveTo(12, 9, 1, 3);
    c.quadraticCurveTo(-12, 9, -23, 4);
    c.closePath();
  }, SUIT);
  ctx.restore();
  p.path(head, null, LINE, 1.7);

  const look = alarmed ? -1.6 : 1.4;
  const blink = !alarmed && t % 3.1 < 0.12;
  for (const side of [-1, 1]) {
    if (blink) {
      p.curve([side * 9 - 5, -2, side * 9, 1, side * 9 + 5, -2], CREAM, 1.8);
      continue;
    }
    p.oval(side * 9 + 1, -2, 5.6, alarmed ? 6.8 : 5.8, '#fcf5e6', '#35211c', 1.2);
    p.oval(side * 9 + 1 + look, -1.6, alarmed ? 1.7 : 3, alarmed ? 2 : 4.2, '#2f4a35');
    if (!alarmed) p.oval(side * 9 + 1.2, -3.6, 1.1, 1.3, '#fff');
  }
  p.poly([-1, 7, 5, 7, 2, 9.8], '#b9655a', LINE, 0.8);
  if (alarmed) {
    p.path((c) => c.ellipse(2, 13.6, 5.4, 4.6, 0, 0, TAU), '#6e2a2a', '#35211c', 1.3);
    p.oval(2, 16, 3, 1.8, '#c9695a');
  } else {
    p.curve([-4, 10.6, -1, 14.4, 2, 10.4], '#35211c', 1.3);
    p.curve([2, 10.4, 5, 14.4, 8, 10.6], '#35211c', 1.3);
  }
  for (const side of [-1, 1]) {
    p.line([side * 13 + 1, 9, side * 27, 6], 'rgba(75,50,38,.8)', 0.9);
    p.line([side * 13 + 1, 12, side * 26, 13], 'rgba(75,50,38,.8)', 0.9);
  }
}
