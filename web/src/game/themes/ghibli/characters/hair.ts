import { TAU } from '../../../render/math';
import type { Shape } from '../brush';
import type { CelPen } from '../pen';

export interface HairLook {
  readonly color: string;
  readonly shade: string;
  readonly light: string;
}

export const KID_HAIR: HairLook = { color: '#4a342e', shade: '#35262c', light: '#74523f' };
export const MOM_HAIR: HairLook = { color: '#3d2f38', shade: '#2a2130', light: '#665060' };

export interface HairMove {
  /** Sideways push on the tips, in head radii. */
  readonly sway: number;
  /** 0 lies flat, 1 stands on end. */
  readonly bristle: number;
  readonly turn: number;
}

/** A child's mop. Every tuft is a tip between two valleys; the fringe is a second row that hangs down. */
export function drawMop(p: CelPen, r: number, look: HairLook, { sway, bristle, turn }: HairMove, line = 1): void {
  const tufts = 9;
  const crown: Shape = (c) => {
    c.moveTo(-r * 1.03, r * 0.2);
    for (let i = 0; i < tufts; i++) {
      const from = Math.PI * (1.03 - (i / tufts) * 1.06);
      const to = Math.PI * (1.03 - ((i + 1) / tufts) * 1.06);
      const middle = from + (to - from) * 0.42;
      const uneven = [0.05, 0.12, 0.03, 0.14, 0.26, 0.08, 0.13, 0.02, 0.06][i];
      const reach = r * (1.13 + uneven * 0.8 + bristle * (i % 2 ? 0.62 : 0.4));
      const up = Math.sin(middle);
      const tipX = Math.cos(middle) * reach + sway * r * (0.25 + up * 0.4);
      const tipY = -up * reach * 1.08;
      const valley = r * (1.08 + bristle * 0.05);
      const endX = Math.cos(to) * valley;
      const endY = -Math.sin(to) * valley * 1.09;
      const lean = 0.35 - bristle * 0.3;
      c.quadraticCurveTo(
        Math.cos(from + (middle - from) * lean) * reach * 0.98,
        -Math.sin(from + (middle - from) * lean) * reach * 1.06,
        tipX,
        tipY,
      );
      c.quadraticCurveTo(Math.cos(middle) * valley, -up * valley * 1.09, endX, endY);
    }
    c.lineTo(r * 1.03, r * 0.18);
    fringe(c, r, turn, sway, bristle);
    c.closePath();
  };
  p.cel(
    crown,
    look.color,
    look.shade,
    (c) => {
      c.moveTo(-r * 1.8, r * 0.5);
      c.lineTo(-r * 1.8, -r * 1.7);
      c.lineTo(-r * 0.78, -r * 1.7);
      c.quadraticCurveTo(-r * 0.94, -r * 0.86, -r * 0.5, -r * 0.66);
      c.quadraticCurveTo(-r * 0.62, -r * 0.34, -r * 0.3, r * 0.1);
      c.closePath();
    },
    1.8 * line,
  );
  const shine = sway * r * 0.2;
  p.path((c) => {
    c.moveTo(r * 0.14 + shine, -r * 1.0);
    c.quadraticCurveTo(r * 0.62 + shine, -r * 0.94, r * 0.82, -r * 0.52);
    c.quadraticCurveTo(r * 0.62, -r * 0.72, r * 0.5, -r * 0.7);
    c.quadraticCurveTo(r * 0.5, -r * 0.82, r * 0.34, -r * 0.8);
    c.quadraticCurveTo(r * 0.3, -r * 0.92, r * 0.14 + shine, -r);
    c.closePath();
  }, look.light);
}

function fringe(c: CanvasRenderingContext2D, r: number, turn: number, sway: number, bristle: number): void {
  const shift = turn * r * 0.14;
  const lift = bristle * 0.24;
  const tips = [
    [0.84, 0.04, 0.68, -0.34],
    [0.54, -0.1, 0.34, -0.42],
    [0.2, -0.02, -0.02, -0.44],
    [-0.2, -0.12, -0.4, -0.38],
    [-0.62, 0.0, -0.78, -0.26],
  ];
  c.quadraticCurveTo(r * 0.98, -r * 0.1, r * 0.92, -r * 0.24);
  for (const [tipX, tipY, valleyX, valleyY] of tips) {
    c.quadraticCurveTo(r * (tipX + 0.1), r * (tipY - 0.2 - lift), r * (tipX + sway * 0.3) + shift, r * (tipY - lift));
    c.quadraticCurveTo(r * (tipX - 0.08), r * (valleyY + 0.1 - lift), r * valleyX + shift * 0.6, r * (valleyY - lift));
  }
  c.quadraticCurveTo(-r * 0.92, -r * 0.1, -r * 1.03, r * 0.2);
}

/** Short hair behind the ears and neck. */
export function drawNape(p: CelPen, r: number, look: HairLook, line = 1): void {
  p.path(
    (c) => {
      c.moveTo(-r * 1.04, -r * 0.3);
      c.quadraticCurveTo(-r * 1.14, r * 0.4, -r * 0.74, r * 0.66);
      c.quadraticCurveTo(-r * 0.6, r * 0.5, -r * 0.44, r * 0.72);
      c.lineTo(r * 0.44, r * 0.72);
      c.quadraticCurveTo(r * 0.6, r * 0.5, r * 0.74, r * 0.66);
      c.quadraticCurveTo(r * 1.14, r * 0.4, r * 1.04, -r * 0.3);
      c.closePath();
    },
    look.shade,
    '#2a1b1e',
    1.4 * line,
  );
}

/** Hair combed back into a bun with a wooden pin. When it bristles, strands shoot out all around. */
export function drawBunBack(
  p: CelPen,
  r: number,
  look: HairLook,
  { sway, bristle }: HairMove,
  line = 1,
  pin = '#c39a57',
): void {
  if (bristle > 0.08) {
    p.path(
      (c) => {
        const spikes = 15;
        for (let i = 0; i <= spikes * 2; i++) {
          const angle = Math.PI * (1.16 - (i / (spikes * 2)) * 1.32);
          const reach = i % 2 ? r * (1.3 + bristle * (0.62 + 0.3 * Math.sin(i * 2.4))) : r * 1.02;
          const x = Math.cos(angle) * reach + sway * r * 0.4 * (i % 2);
          c.lineTo(x, -Math.sin(angle) * reach * 1.06 - r * 0.06);
        }
        c.closePath();
      },
      look.color,
      '#2a1b1e',
      1.6 * line,
    );
  }
  p.at(
    -r * 0.5 + sway * r * 0.16,
    -r * 1.12 - bristle * r * 0.12,
    () => {
      p.line([-r * 0.62, r * 0.2, r * 0.66, -r * 0.3], '#3f281f', r * 0.15);
      p.line([-r * 0.62, r * 0.2, r * 0.66, -r * 0.3], pin, r * 0.085);
      p.cel(
        (c) => c.ellipse(0, 0, r * 0.48, r * 0.42, -0.3, 0, TAU),
        look.color,
        look.shade,
        (c) => c.ellipse(-r * 0.14, r * 0.16, r * 0.46, r * 0.34, -0.3, 0, TAU),
        1.7 * line,
      );
      p.curve([-r * 0.26, r * 0.1, 0, -r * 0.3, r * 0.3, -r * 0.02], look.light, r * 0.06);
    },
    sway * 0.3,
  );
  p.path((c) => c.ellipse(0, -r * 0.06, r * 1.06, r * 1.1, 0, 0, TAU), look.shade, '#2a1b1e', 1.6 * line);
}

export function drawCombedFront(p: CelPen, r: number, look: HairLook, { sway, turn }: HairMove, line = 1): void {
  const part = turn * r * 0.26;
  p.cel(
    (c) => {
      c.moveTo(-r * 1.05, r * 0.16);
      c.bezierCurveTo(-r * 1.2, -r * 1.46, r * 1.2, -r * 1.46, r * 1.05, r * 0.12);
      c.quadraticCurveTo(r * 1.0, -r * 0.24, r * 0.74, -r * 0.42);
      c.quadraticCurveTo(r * 0.36 + part, -r * 0.62, part, -r * 0.74);
      c.quadraticCurveTo(-r * 0.4 + part, -r * 0.6, -r * 0.8, -r * 0.34);
      c.quadraticCurveTo(-r * 1.02, -r * 0.14, -r * 1.05, r * 0.16);
      c.closePath();
    },
    look.color,
    look.shade,
    (c) => {
      c.moveTo(-r * 1.4, r * 0.4);
      c.lineTo(-r * 1.4, -r * 1.3);
      c.quadraticCurveTo(-r * 0.7, -r * 1.1, -r * 0.5, -r * 0.44);
      c.lineTo(-r * 0.7, r * 0.4);
      c.closePath();
    },
    1.8 * line,
  );
  p.curve([part + r * 0.04, -r * 0.78, r * 0.52, -r * 0.98, r * 0.86, -r * 0.42], look.light, r * 0.075);
  // A few loose strands.
  p.curve([-r * 0.92, -r * 0.1, -r * 1.12, r * 0.3, -r * 0.92 + sway * r * 0.5, r * 0.62], look.color, r * 0.065);
  p.curve([r * 0.94, -r * 0.1, r * 1.04, r * 0.24, r * 0.92 + sway * r * 0.5, r * 0.5], look.color, r * 0.05);
}
