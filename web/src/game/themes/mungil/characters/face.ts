import { TAU } from '../../../render/math';
import { BLUSH, EYE, LINE, MOUTH, TEAR, TEAR_LINE, TONGUE, WHITE } from '../palette';
import type { SketchPen } from '../pen';

export type Eyes =
  'dot' | 'shine' | 'teary' | 'happy' | 'squeeze' | 'flat' | 'shock' | 'spiral' | 'doubt' | 'rage' | 'blink';
export type Mouth = 'cat' | 'smile' | 'laugh' | 'o' | 'wave' | 'flat' | 'frown' | 'scream' | 'none';

export interface Look {
  readonly eyes: Eyes;
  readonly mouth: Mouth;
  readonly brows?: 'worried' | 'angry' | 'raised';
  /** Tears jump out in little arcs. */
  readonly crying?: boolean;
  readonly lashes?: boolean;
  /** Off for faces that bring a beak of their own. */
  readonly nose?: boolean;
}

/** Low and far apart, as on a baby. */
const EYE_X = 21;
const EYE_Y = 10;

/** The face of a head that is about 108 units wide. `turn` is -1 for left and 1 for right. */
export function drawFace(p: SketchPen, look: Look, turn: number, t: number): void {
  const x = turn * 9;
  const spread = 1 - Math.abs(turn) * 0.1;
  const blinks = look.eyes === 'dot' || look.eyes === 'shine' || look.eyes === 'doubt';
  const eyes = blinks && t % 3.7 < 0.13 ? 'blink' : look.eyes;
  for (const side of [-1, 1]) {
    const eyeX = x + side * EYE_X * spread;
    drawBlush(p, x + side * 36 * spread, 24);
    p.at(eyeX, EYE_Y, () => drawEye(p, eyes, side, t));
    if (look.lashes && eyes !== 'happy' && eyes !== 'shock') {
      p.line([eyeX + side * 5, 4, eyeX + side * 10, -0.5], EYE, 2);
      p.line([eyeX + side * 7, 8, eyeX + side * 12.5, 6], EYE, 2);
    }
    if (look.brows) drawBrow(p, look.brows, eyeX, side);
  }
  if (look.nose !== false) p.oval(x * 1.1, 16.5, 3.4, 2.4, '#bd8074');
  p.at(x * 1.05, 24, () => drawMouth(p, look.mouth, t));
  if (look.crying) drawTears(p, x, spread, t);
}

function drawBlush(p: SketchPen, x: number, y: number): void {
  p.oval(x, y, 9, 5.6, 'rgba(247,159,174,.55)');
  for (const i of [-1, 0, 1]) p.line([x + i * 4 + 1.4, y - 2.6, x + i * 4 - 1.4, y + 2.6], BLUSH, 1.5);
}

function drawEye(p: SketchPen, eyes: Eyes, side: number, t: number): void {
  switch (eyes) {
    case 'dot':
      p.oval(0, 0, 5.6, 7.2, EYE);
      p.oval(-1.6, -2.8, 1.9, 2.4, WHITE);
      return;
    case 'shine':
      p.oval(0, -1, 9.4, 11.4, EYE);
      p.oval(0, 5, 6.4, 4.4, '#a8737f');
      p.oval(-3, -5, 3.9, 4.6, WHITE);
      p.oval(3.6, 2.6, 1.9 + 0.5 * Math.sin(t * 9 + side), 2, WHITE);
      return;
    case 'teary': {
      const shiver = Math.sin(t * 21 + side) * 0.7;
      p.oval(0, 0, 9.6, 11, EYE);
      p.oval(-3 + shiver, -4, 3.6, 4.2, WHITE);
      p.oval(3.2 - shiver, 2, 2.6, 2.2, WHITE);
      p.oval(0, 9.4, 10.4, 5 + shiver * 0.6, TEAR, TEAR_LINE, 1.6);
      p.oval(-3, 8.6, 2.6, 1.5, WHITE);
      return;
    }
    case 'happy':
      p.arc(0, 4, 7.4, Math.PI * 1.1, Math.PI * 1.9, EYE, 3);
      return;
    case 'squeeze':
      p.line([side * 6, -6, -side * 5, 0, side * 6, 6], EYE, 3);
      return;
    case 'flat':
      p.sketch([-7.5, 0, 0, 0.8, 7.5, 0], EYE, 3);
      return;
    case 'blink':
      p.sketch([-6.5, 1, 0, 3, 6.5, 1], EYE, 2.6);
      return;
    case 'shock':
      p.round(0, 0, 10.6, 12, WHITE, LINE, 2.3);
      p.oval(side * -0.8, 0.6, 2.4, 2.8, EYE);
      return;
    case 'spiral':
      p.path(
        (c) => {
          for (let i = 0; i <= 26; i++) {
            const angle = i * 0.52 + t * 5;
            c.lineTo(Math.cos(angle) * i * 0.38, Math.sin(angle) * i * 0.38);
          }
        },
        null,
        EYE,
        2,
      );
      return;
    case 'doubt':
      p.path((c) => c.ellipse(0, -1, 6.6, 8, 0, 0, Math.PI), EYE);
      p.line([-9.5, -1.4, 9.5, -1.4], EYE, 2.8);
      p.oval(-1.8, 1.8, 1.7, 1.5, WHITE);
      return;
    case 'rage':
      p.path(
        (c) => {
          c.moveTo(side * 11, -9);
          c.lineTo(-side * 9, 1);
          c.quadraticCurveTo(-side * 2, 13, side * 9, 7);
          c.closePath();
        },
        WHITE,
        LINE,
        1.8,
      );
      p.line([side * 13, -10, -side * 10, 1.6], EYE, 4);
      p.oval(side * 1.6, 2.6, 2.4, 2.8, EYE);
  }
}

function drawBrow(p: SketchPen, brows: NonNullable<Look['brows']>, x: number, side: number): void {
  if (brows === 'raised') p.sketch([x - 6, -10, x, -13, x + 6, -10], LINE, 2.3);
  else if (brows === 'worried') p.sketch([x + side * 8, -6, x, -10, x - side * 6, -13], LINE, 2.3);
  else p.line([x + side * 9, -12, x - side * 9, -4], LINE, 3);
}

function drawMouth(p: SketchPen, mouth: Mouth, t: number): void {
  switch (mouth) {
    case 'cat':
      p.arc(-4.4, 0, 4.4, 0.05 * Math.PI, 0.9 * Math.PI, EYE, 2.3);
      p.arc(4.4, 0, 4.4, 0.1 * Math.PI, 0.95 * Math.PI, EYE, 2.3);
      return;
    case 'smile':
      p.arc(0, -4, 8, 0.16 * Math.PI, 0.84 * Math.PI, EYE, 2.4);
      return;
    case 'laugh':
      openMouth(p, 11 + Math.sin(t * 11) * 0.7, 14);
      return;
    case 'o':
      p.oval(0, 4, 4.8, 6, MOUTH, LINE, 2);
      return;
    case 'wave':
      p.sketch([-10, 3, -6, -0.4, -2, 3.4, 2, -0.4, 6, 3.4, 10, 0], EYE, 2.4);
      return;
    case 'flat':
      p.sketch([-6, 2, 0, 1.6, 6, 2], EYE, 2.4);
      return;
    case 'frown':
      p.arc(0, 8, 7.4, 1.2 * Math.PI, 1.8 * Math.PI, EYE, 2.4);
      return;
    case 'scream': {
      const jaw = 17 + Math.sin(t * 27) * 1.4;
      p.blob([0, -4, 13, -2, 17, 7, 11, jaw, 0, jaw - 3, -11, jaw, -17, 7, -13, -2], MOUTH, LINE, 2.3);
      p.oval(0, jaw - 7, 8, 3.6, TONGUE);
    }
  }
}

function openMouth(p: SketchPen, w: number, h: number): void {
  const { ctx } = p;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-w, -2);
  ctx.quadraticCurveTo(0, 1, w, -2);
  ctx.bezierCurveTo(w, h * 0.8, w * 0.5, h, 0, h);
  ctx.bezierCurveTo(-w * 0.5, h, -w, h * 0.8, -w, -2);
  ctx.closePath();
  p.paint(MOUTH, LINE, 4.4);
  ctx.clip();
  p.oval(0, h, w * 0.7, h * 0.42, TONGUE);
  ctx.restore();
}

export function drawTears(p: SketchPen, x: number, spread: number, t: number): void {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const life = (t * 1.5 + i / 3 + (side > 0 ? 0.16 : 0)) % 1;
      const dx = x + side * (EYE_X * spread + 13 + life * 30);
      const dy = EYE_Y + 2 - Math.sin(life * TAU * 0.4) * 11 + life * life * 40;
      p.drop(dx, dy, 5.4 * (1 - life * 0.4), side * (0.5 - life * 1.4));
    }
  }
}
