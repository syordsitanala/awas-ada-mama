import { TAU } from '../../../render/math';
import { withAlpha } from '../../../render/math';
import type { Shape } from '../brush';
import { LINE, SKIN, SKIN_SHADE } from '../palette';
import type { CelPen } from '../pen';

/** A face as plain numbers, so springs can move it from one feeling to the next. */
export type Expression = {
  /** Which way the head points: -1 is left, 1 is right. */
  turn: number;
  /** Open eyes: 0 is shut, 1 is relaxed, more is wide. */
  lid: number;
  pupil: number;
  lookX: number;
  lookY: number;
  /** Height of the brows. */
  brow: number;
  /** 1 is angry, -1 is worried. */
  frown: number;
  /** Mouth: how far it opens, how wide it is, and the bend of its corners. */
  open: number;
  wide: number;
  smile: number;
  blush: number;
  tears: number;
};

export const CALM: Expression = {
  turn: 0.5,
  lid: 1,
  pupil: 1,
  lookX: 0.5,
  lookY: 0,
  brow: 0,
  frown: 0,
  open: 0,
  wide: 1,
  smile: 0.25,
  blush: 0.35,
  tears: 0,
};

export interface FaceShape {
  /** Half the width of the head. */
  readonly r: number;
  /** 1 has the round cheeks of a child, 0 a narrow chin. */
  readonly cheeks: number;
  readonly skin?: string;
  readonly shade?: string;
  readonly iris?: string;
  /** Size of the eyes. */
  readonly eyes?: number;
  readonly lashes?: boolean;
  readonly brows?: string;
  /** 1 draws the thin line at its normal width. */
  readonly line?: number;
}

const INK = '#35211c';

export function headShape(r: number, cheeks: number): Shape {
  const jaw = 0.5 + cheeks * 0.24;
  const low = 0.24 + cheeks * 0.26;
  return (c) => {
    c.moveTo(-r, -r * 0.12);
    c.bezierCurveTo(-r * 1.02, -r * 1.22, r * 1.02, -r * 1.22, r, -r * 0.12);
    c.bezierCurveTo(r * 1.01, r * low, r * jaw, r * 0.88, r * 0.2, r * 1.02);
    c.quadraticCurveTo(0, r * 1.07, -r * 0.2, r * 1.02);
    c.bezierCurveTo(-r * jaw, r * 0.88, -r * 1.01, r * low, -r, -r * 0.12);
    c.closePath();
  };
}

/** Head without hair. The origin is the middle of the head. The light comes from the right. */
export function drawFace(p: CelPen, shape: FaceShape, e: Expression, t: number): void {
  const { r, cheeks, skin = SKIN, shade = SKIN_SHADE, eyes = 1, line = 1 } = shape;
  const shift = e.turn * r * 0.2;
  const ear = (side: number) =>
    p.cel(
      (c) => c.ellipse(side * r * 0.98 - shift * 0.5, r * 0.2, r * 0.15, r * 0.21, side * 0.15, 0, TAU),
      skin,
      shade,
      (c) => c.ellipse(side * r * 0.98 - shift * 0.5, r * 0.22, r * 0.07, r * 0.12, 0, 0, TAU),
      1.6 * line,
    );
  if (e.turn < 0.75) ear(1);
  if (e.turn > -0.75) ear(-1);
  p.cel(
    headShape(r, cheeks),
    skin,
    shade,
    (c) => {
      c.moveTo(-r * 1.3, -r * 1.3);
      c.lineTo(r * 1.3, -r * 1.3);
      c.lineTo(r * 1.3, -r * 0.3);
      c.quadraticCurveTo(r * 0.2, -r * 0.08, -r * 0.52, -r * 0.16);
      c.quadraticCurveTo(-r * 0.84, r * 0.34, -r * 0.4, r * 1.02);
      c.lineTo(-r * 1.3, r * 1.3);
      c.closePath();
    },
    1.8 * line,
  );

  const gap = r * 0.4;
  const eyeY = r * 0.17;
  const near = Math.abs(e.turn);
  const place = (side: number) => {
    const far = side * e.turn > 0 ? near : 0;
    return { x: shift + side * gap * (1 - far * 0.16), squeeze: 1 - far * 0.14 };
  };
  drawBlush(p, r, shift, e.blush, line);
  for (const side of [-1, 1]) {
    const { x, squeeze } = place(side);
    p.at(x, eyeY, () => drawEye(p, shape, r * eyes, side, e), 0, squeeze, 1);
  }
  drawNose(p, r, shift, shade, line);
  p.at(shift * 1.12, r * 0.64, () => drawMouth(p, r, e, line));
  if (e.tears > 0.05) for (const side of [-1, 1]) drawTear(p, r, place(side).x, eyeY, side, e.tears, t);
}

function drawEye(
  p: CelPen,
  { iris = '#7a4e2f', lashes, brows = INK, line = 1 }: FaceShape,
  r: number,
  side: number,
  e: Expression,
): void {
  const { ctx } = p;
  const w = r * 0.2;
  const h = r * 0.25;
  const lid = Math.max(0, e.lid);
  if (lid < 0.16) {
    const bend = e.smile > 0.3 ? -h * 1.1 : h * 0.7;
    const y = e.smile > 0.3 ? h * 0.35 : h * 0.1;
    p.curve([-w * 1.05, y, 0, y + bend, w * 1.05, y], INK, r * 0.085);
  } else {
    const top = -h * 1.62 * lid;
    const bottom = h * (0.75 + 0.5 * Math.min(1, lid));
    const upper = (c: CanvasRenderingContext2D) => {
      c.moveTo(-w, h * 0.12);
      c.bezierCurveTo(-w * 0.72, top, w * 0.72, top, w, h * 0.12);
    };
    ctx.save();
    ctx.beginPath();
    upper(ctx);
    ctx.bezierCurveTo(w * 0.62, bottom, -w * 0.62, bottom, -w, h * 0.12);
    ctx.closePath();
    ctx.fillStyle = '#fcf5e6';
    ctx.fill();
    ctx.clip();
    const rx = w * 0.68 * e.pupil;
    const ry = h * 0.86 * e.pupil;
    const x = e.lookX * w * 0.36;
    const y = h * 0.02 + e.lookY * h * 0.24;
    p.oval(x, y, rx, ry, INK);
    p.oval(x, y + ry * 0.42, rx * 0.66, ry * 0.42, iris);
    p.rect(-w, -h * 1.4, w * 2, h * 1.4 + top * 0.52, 'rgba(70,44,50,.28)');
    if (e.pupil > 0.6) p.oval(x - rx * 0.34, y - ry * 0.4, r * 0.05 * e.pupil, r * 0.056 * e.pupil, '#fff');
    ctx.restore();
    p.path(upper, null, INK, r * 0.082);
    p.curve(
      [
        -w * 0.5,
        h * 0.12 + (bottom - h * 0.12) * 0.72,
        0,
        bottom * 0.84,
        w * 0.5,
        h * 0.12 + (bottom - h * 0.12) * 0.72,
      ],
      withAlpha(LINE, 0.65),
      r * 0.03,
    );
    if (lashes) p.line([side * w, h * 0.12, side * w * 1.34, -h * 0.14], INK, r * 0.06);
  }
  const y = -h * (1.72 + e.brow * 0.75) + (1 - Math.min(1, lid)) * h * 0.24;
  const inner = y + e.frown * h * (e.frown > 0 ? 0.85 : 0.62);
  const outer = y - e.frown * h * 0.34;
  p.curve(
    [side * w * 1.2, outer, side * w * 0.2, (inner + outer) / 2 - h * 0.3, -side * w * 0.95, inner],
    brows,
    r * 0.075 * line,
  );
}

function drawNose(p: CelPen, r: number, shift: number, shade: string, line: number): void {
  const x = shift * 1.5;
  p.oval(x + r * 0.03, r * 0.43, r * 0.07, r * 0.035, shade);
  p.curve(
    [x + r * 0.05, r * 0.33, x + r * 0.11, r * 0.42, x + r * 0.02, r * 0.44],
    withAlpha(LINE, 0.8),
    r * 0.034 * line,
  );
}

function drawBlush(p: CelPen, r: number, shift: number, blush: number, line: number): void {
  if (blush < 0.05) return;
  for (const side of [-1, 1]) {
    const x = shift + side * r * 0.58;
    p.oval(x, r * 0.46, r * 0.2, r * 0.12, `rgba(222,110,84,${0.34 * Math.min(1, blush)})`);
    if (blush < 0.5) continue;
    for (let i = -1; i <= 1; i++) {
      const at = x + i * r * 0.085;
      p.line(
        [at + r * 0.03, r * 0.4, at - r * 0.03, r * 0.5],
        `rgba(190,84,64,${0.7 * Math.min(1, blush)})`,
        r * 0.03 * line,
      );
    }
  }
}

function drawMouth(p: CelPen, r: number, { open, wide, smile }: Expression, line: number): void {
  const w = r * 0.25 * wide;
  if (open < 0.09) {
    p.curve([-w, -smile * w * 0.18, 0, smile * w * 0.72, w, -smile * w * 0.18], INK, r * 0.055 * line);
    return;
  }
  const drop = r * 0.52 * open;
  const corner = -smile * r * 0.06;
  const shape: Shape = (c) => {
    c.moveTo(-w, corner);
    c.quadraticCurveTo(0, corner + smile * r * 0.1 - (smile < 0 ? open * r * 0.1 : 0), w, corner);
    c.bezierCurveTo(w * 1.02, corner + drop * 1.08, -w * 1.02, corner + drop * 1.08, -w, corner);
    c.closePath();
  };
  const { ctx } = p;
  ctx.save();
  ctx.beginPath();
  shape(ctx);
  ctx.fillStyle = '#6e2a2a';
  ctx.fill();
  ctx.clip();
  p.oval(0, corner + drop * 0.92, w * 0.62, drop * 0.42, '#c9695a');
  if (wide > 0.9) p.rect(-w, corner - r * 0.2, w * 2, r * 0.2 + r * 0.09 + smile * r * 0.05, '#fcf5e6');
  ctx.restore();
  p.path(shape, null, INK, r * 0.05 * line);
}

/** The tear swells on the lower lid, wobbles, and only then lets go. */
function drawTear(p: CelPen, r: number, x: number, eyeY: number, side: number, amount: number, t: number): void {
  const cycle = (t * 0.55 + (side > 0 ? 0.45 : 0)) % 1;
  const grown = Math.min(1, cycle / 0.62);
  const fall = cycle > 0.68 ? ((cycle - 0.68) / 0.32) ** 2 : 0;
  const size = r * 0.24 * amount * (0.5 + 0.5 * grown);
  const wobble = Math.sin(t * 15) * 0.1 * grown;
  const y = eyeY + r * 0.23 + fall * r * 0.85;
  p.at(
    x + side * r * 0.06,
    y,
    () => {
      p.path(
        (c) => {
          c.moveTo(0, -size * (fall > 0 ? 1.5 : 0.75));
          c.bezierCurveTo(size * 0.9, -size * 0.7, size * 1.3, size * 1.1, 0, size * 1.15);
          c.bezierCurveTo(-size * 1.3, size * 1.1, -size * 0.9, -size * 0.7, 0, -size * (fall > 0 ? 1.5 : 0.75));
          c.closePath();
        },
        'rgba(190,226,232,.92)',
        'rgba(74,110,128,.85)',
        r * 0.035,
      );
      p.oval(-size * 0.35, size * 0.1, size * 0.22, size * 0.3, '#fff');
    },
    0,
    1 + wobble,
    1 - wobble,
  );
}
