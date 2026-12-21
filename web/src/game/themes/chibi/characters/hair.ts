import { INK, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import type { HeadPart } from './head';

/** Fringes as control point and tip pairs, from right to left, in head radii. */
export const BANGS = [
  0.98, -0.12, 0.86, -0.3, 0.8, -0.1, 0.66, -0.02, 0.56, -0.22, 0.44, -0.38, 0.36, -0.14, 0.16, -0.01, 0.04, -0.24,
  -0.08, -0.4, -0.18, -0.14, -0.36, -0.02, -0.46, -0.22, -0.58, -0.36, -0.68, -0.12, -0.84, 0.02, -0.92, -0.1, -0.94,
  -0.24, -1, -0.05, -1.08, 0.1,
];
export const PARTED = [0.7, -0.24, 0, -0.62, -0.7, -0.24, -1.08, 0.1];
export const SWEPT = [0.9, -0.18, 0.52, -0.5, 0.1, -0.16, -0.62, 0, -0.74, -0.2, -0.86, -0.3, -0.98, -0.1, -1.08, 0.1];

export function drawHairTop(p: ChibiPen, r: number, tips: readonly number[], color: string, line: number): void {
  p.path(
    (c) => {
      c.moveTo(-r * 1.08, r * 0.1);
      c.bezierCurveTo(-r * 1.26, -r * 1.55, r * 1.26, -r * 1.55, r * 1.08, r * 0.1);
      for (let i = 0; i < tips.length; i += 4) {
        c.quadraticCurveTo(tips[i] * r, tips[i + 1] * r, tips[i + 2] * r, tips[i + 3] * r);
      }
      c.closePath();
    },
    color,
    INK,
    line,
  );
  const shine = (from: number, to: number) =>
    p.path(
      (c) => c.ellipse(0, -r * 0.3, r * 0.78, r * 0.56, 0, Math.PI * from, Math.PI * to),
      null,
      'rgba(255,255,255,.38)',
      r * 0.1,
    );
  shine(1.18, 1.46);
  shine(1.53, 1.58);
}

export function hairTop(tips: readonly number[], color: string, extra?: HeadPart): HeadPart {
  return (p, r, line, t) => {
    drawHairTop(p, r, tips, color, line);
    extra?.(p, r, line, t);
  };
}

export function hairBack(color: string, bun = false): HeadPart {
  return (p, r, line) => {
    if (bun) p.oval(0, -r * 1.16, r * 0.42, r * 0.35, color, INK, line);
    p.oval(0, -r * 0.1, r * 1.1, r, color, INK, line);
  };
}

function drawRoller(p: ChibiPen, x: number, y: number, r: number, rotation: number): void {
  p.at(
    x,
    y,
    () => {
      p.box(-r, -r * 0.62, r * 2, r * 1.24, r * 0.5, '#ffa9cf', INK, Math.max(1.2, r * 0.24));
      p.line([-r * 0.35, -r * 0.4, -r * 0.35, r * 0.4], '#e5709f', r * 0.16);
      p.line([r * 0.35, -r * 0.4, r * 0.35, r * 0.4], '#e5709f', r * 0.16);
    },
    rotation,
  );
}

export const rollers: HeadPart = (p, r) => {
  drawRoller(p, -r * 0.56, -r * 0.74, r * 0.21, -0.6);
  drawRoller(p, 0, -r * 0.93, r * 0.21, 0);
  drawRoller(p, r * 0.56, -r * 0.74, r * 0.21, 0.6);
};

export const starClip: HeadPart = (p, r, line) => {
  p.star(r * 0.66, -r * 0.56, r * 0.2, YELLOW, INK, line * 0.8);
};

export const headband: HeadPart = (p, r, line) => {
  p.box(-r * 1.06, -r * 0.52, r * 2.12, r * 0.26, r * 0.1, YELLOW, INK, line * 0.8);
};
