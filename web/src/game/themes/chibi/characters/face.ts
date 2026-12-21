import { TAU } from '../../../render/math';
import { INK, SKIN, WHITE } from '../palette';
import type { ChibiPen } from '../pen';

export type EyeKind =
  | 'open'
  | 'star'
  | 'cry'
  | 'half'
  | 'sus'
  | 'angry'
  | 'happy'
  | 'shut'
  | 'flat'
  | 'squeeze'
  | 'blank'
  | 'swirl'
  | 'rage';
export type MouthKind = 'smile' | 'cat' | 'o' | 'wave' | 'frown' | 'scream' | 'flat';
export type Side = -1 | 1;

export interface EyeLook {
  readonly eye?: EyeKind;
  readonly blink?: boolean;
  /** Where the pupils point, from -1 to 1. */
  readonly lookX?: number;
  readonly lookY?: number;
  readonly iris?: string;
  readonly irisLight?: string;
  readonly skin?: string;
  /** Rotation of star and swirl eyes. */
  readonly spin?: number;
}

const CAN_BLINK: readonly EyeKind[] = ['open', 'cry', 'half', 'sus'];

export function drawEye(p: ChibiPen, x: number, y: number, r: number, side: Side, look: EyeLook): void {
  const wanted = look.eye ?? 'open';
  const kind = look.blink && CAN_BLINK.includes(wanted) ? 'shut' : wanted;
  p.at(x, y, () => {
    if (!drawSimpleEye(p, r, side, kind, look)) drawIrisEye(p, r, side, kind, look);
  });
}

/** Eyes that are only a few lines. Returns false for the kinds that need an iris. */
function drawSimpleEye(p: ChibiPen, r: number, side: Side, kind: EyeKind, look: EyeLook): boolean {
  const w = r * 0.8;
  const h = r;
  const lookX = look.lookX ?? 0;
  switch (kind) {
    case 'happy':
      p.curve([-w, r * 0.3, 0, -r * 0.95, w, r * 0.3], INK, r * 0.28);
      return true;
    case 'shut':
      p.curve([-w, r * 0.05, 0, r * 0.6, w, r * 0.05], INK, r * 0.26);
      return true;
    case 'flat':
      p.line([-w, 0, w, 0], INK, r * 0.28);
      return true;
    case 'squeeze':
      p.line([side * w * 0.7, -h * 0.5, -side * w * 0.6, 0, side * w * 0.7, h * 0.5], INK, r * 0.26);
      return true;
    case 'blank':
      p.oval(0, 0, w * 1.05, h * 1.05, WHITE, INK, r * 0.2);
      p.oval(lookX * w * 0.2, 0, r * 0.13, r * 0.13, INK);
      return true;
    case 'swirl':
      p.path(
        (c) => {
          c.moveTo(0, 0);
          for (let i = 1; i <= 44; i++) {
            const angle = (i / 44) * TAU * 2.3 + (look.spin ?? 0);
            const reach = (i / 44) * h;
            c.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
          }
        },
        null,
        INK,
        r * 0.17,
      );
      return true;
    case 'rage':
      p.poly(
        [side * w * 1.2, -h * 0.66, -side * w * 0.95, h * 0.1, -side * w * 0.3, h * 0.62, side * w, h * 0.46],
        WHITE,
        INK,
        r * 0.18,
      );
      p.oval(side * w * 0.15 + lookX * w * 0.15, h * 0.12, r * 0.15, r * 0.15, '#e5304a');
      return true;
    default:
      return false;
  }
}

function drawIrisEye(p: ChibiPen, r: number, side: Side, kind: EyeKind, look: EyeLook): void {
  const { ctx } = p;
  const w = r * 0.8;
  const h = r;
  const ix = (look.lookX ?? 0) * w * 0.24;
  const iy = (look.lookY ?? 0) * h * 0.16 + h * 0.05;
  const skin = look.skin ?? SKIN;
  const sleepy = kind === 'half' || kind === 'sus';

  ctx.save();
  p.oval(0, 0, w, h, WHITE);
  ctx.clip();
  const shade = ctx.createLinearGradient(0, iy - h * 0.9, 0, iy + h * 0.9);
  shade.addColorStop(0, INK);
  shade.addColorStop(0.5, look.iris ?? '#8a5a3c');
  shade.addColorStop(1, look.irisLight ?? '#ffe0a8');
  p.oval(ix, iy, w * 0.84, h * 0.92, shade);
  if (kind === 'star') {
    p.star(ix, iy + h * 0.04, w * 0.74, '#fff36b', null, 0, look.spin ?? 0, 5, 0.48);
    p.oval(ix - w * 0.36, iy - h * 0.46, w * 0.2, h * 0.16, WHITE);
  } else {
    p.oval(ix, iy + h * 0.02, w * 0.36, h * 0.42, INK);
    p.rect(-w, -h, w * 2, h * 0.46, 'rgba(59,36,64,.3)');
    p.oval(ix - w * 0.28, iy - h * 0.38, w * 0.32, h * 0.27, WHITE);
    p.oval(ix + w * 0.3, iy + h * 0.4, w * 0.17, h * 0.14, WHITE);
    if (kind === 'cry') p.oval(0, h * 0.92, w, h * 0.34, '#bfeaff');
  }
  if (sleepy) p.rect(-w * 1.3, -h * 1.3, w * 2.6, h * (kind === 'sus' ? 1.15 : 1.28), skin);
  if (kind === 'angry') {
    const lid = [side * w * 1.4, -h * 1.5, -side * w * 1.4, -h * 1.5, -side * w * 1.4, h * 0.12];
    p.poly([...lid, side * w * 1.4, -h * 0.78], skin);
  }
  ctx.restore();

  drawLashes(p, r, side, kind, sleepy);
}

function drawLashes(p: ChibiPen, r: number, side: Side, kind: EyeKind, sleepy: boolean): void {
  const w = r * 0.8;
  const h = r;
  const rim = (from: number, to: number, width: number) =>
    p.path((c) => c.ellipse(0, 0, w, h, 0, Math.PI * from, Math.PI * to), null, INK, width);

  if (sleepy) {
    const lid = kind === 'sus' ? -h * 0.15 : -h * 0.02;
    rim(0.1, 0.9, r * 0.1);
    p.line([-w * 1.05, lid, w * 1.05, lid], INK, r * 0.26);
  } else if (kind === 'angry') {
    rim(0.1, 0.9, r * 0.1);
    p.line([-side * w * 1.1, h * 0.02, side * w * 1.1, -h * 0.62], INK, r * 0.26);
  } else {
    rim(0.2, 0.8, r * 0.09);
    rim(1.06, 1.94, r * 0.27);
    p.line([side * w * 0.92, -h * 0.32, side * w * 1.28, -h * 0.5], INK, r * 0.2);
  }
}

export function drawMouth(p: ChibiPen, x: number, y: number, r: number, kind: MouthKind, line: number): void {
  const inside = '#a82b45';
  const tongue = '#ff8fa0';
  p.at(x, y, () => {
    switch (kind) {
      case 'smile':
        p.path(
          (c) => {
            c.moveTo(-r, -r * 0.3);
            c.quadraticCurveTo(0, 0, r, -r * 0.3);
            c.bezierCurveTo(r * 0.95, r * 1.3, -r * 0.95, r * 1.3, -r, -r * 0.3);
            c.closePath();
          },
          inside,
          INK,
          line,
        );
        p.oval(0, r * 0.5, r * 0.42, r * 0.22, tongue);
        break;
      case 'cat':
        p.path(
          (c) => {
            c.moveTo(-r, -r * 0.2);
            c.quadraticCurveTo(-r * 0.5, r * 0.75, 0, -r * 0.1);
            c.quadraticCurveTo(r * 0.5, r * 0.75, r, -r * 0.2);
          },
          null,
          INK,
          line,
        );
        break;
      case 'o':
        p.oval(0, 0, r * 0.5, r * 0.62, inside, INK, line);
        break;
      case 'wave':
        p.path(
          (c) => {
            c.moveTo(-r, 0);
            c.quadraticCurveTo(-r * 0.75, -r * 0.55, -r * 0.5, 0);
            c.quadraticCurveTo(-r * 0.25, r * 0.55, 0, 0);
            c.quadraticCurveTo(r * 0.25, -r * 0.55, r * 0.5, 0);
            c.quadraticCurveTo(r * 0.75, r * 0.55, r, 0);
          },
          null,
          INK,
          line,
        );
        break;
      case 'frown':
        p.curve([-r * 0.8, r * 0.3, 0, -r * 0.5, r * 0.8, r * 0.3], INK, line);
        break;
      case 'scream':
        p.box(-r, -r * 0.75, r * 2, r * 1.6, r * 0.55, '#8d1f38', INK, line);
        p.box(-r * 0.7, -r * 0.6, r * 1.4, r * 0.32, r * 0.12, WHITE);
        p.oval(0, r * 0.5, r * 0.5, r * 0.24, tongue);
        break;
      case 'flat':
        p.line([-r * 0.6, 0, r * 0.6, 0], INK, line);
        break;
    }
  });
}
