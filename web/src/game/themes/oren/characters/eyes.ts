import { TAU } from '../../../render/math';
import { createRng } from '../../../engine/rng';
import { drawPart, paintPart, type Part } from '../parts';

/** All the acting there is. */
export type Gaze = {
  /** 0 is closed, 1 is normal, 1.35 is wide open. */
  open: number;
  /** 0 is a slit, 1 is a full moon. */
  pupil: number;
  /** -1 to 1. */
  lookX: number;
  lookY: number;
  /** -1 is worried, 1 is angry. */
  brow: number;
};

const EYE_X = 22;
const EYE_Y = -6.5;
const RIM = '#2a120a';

export function paintIris(density: number): Part {
  return paintPart([-14, -14, 28, 28], density, (ctx) => {
    const glow = ctx.createRadialGradient(0, 1, 1, 0, 0, 13.5);
    glow.addColorStop(0, '#d8c24a');
    glow.addColorStop(0.42, '#f0bb33');
    glow.addColorStop(0.74, '#d98a1c');
    glow.addColorStop(0.9, '#8a4a10');
    glow.addColorStop(1, '#3a1a08');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 13.5, 0, TAU);
    ctx.fill();
    const rng = createRng(3);
    for (let i = 0; i < 110; i++) {
      const angle = rng() * TAU;
      const [from, to] = [3 + rng() * 3, 8 + rng() * 4];
      ctx.strokeStyle = i % 2 ? 'rgba(255,232,130,.35)' : 'rgba(120,62,10,.3)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * from, Math.sin(angle) * from);
      ctx.lineTo(Math.cos(angle) * to, Math.sin(angle) * to);
      ctx.stroke();
    }
  });
}

/** `turn` is -1 for left and 1 for right: the far eye gets narrower. */
export function drawEyes(ctx: CanvasRenderingContext2D, iris: Part, gaze: Gaze, turn: number): void {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * EYE_X + turn * 5, EYE_Y);
    ctx.scale(side * (1 - Math.max(0, turn * side) * 0.2), 1);
    drawEye(ctx, iris, gaze, side);
    ctx.restore();
  }
}

/** The right eye: the nose is on the left. */
function drawEye(ctx: CanvasRenderingContext2D, iris: Part, gaze: Gaze, side: number): void {
  const { open, pupil, lookX, lookY, brow } = gaze;
  if (open < 0.14) {
    ctx.strokeStyle = RIM;
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.quadraticCurveTo(-1, 9, 12.5, 0);
    ctx.stroke();
    return;
  }
  const inner = 2.4 - 15.5 * open + Math.max(0, brow) * 9;
  const outer = -0.6 - 15 * open + Math.max(0, -brow) * 8;
  const bottom = 6 + 5.4 * Math.min(1.2, open);
  const lids = () => {
    ctx.beginPath();
    ctx.moveTo(-12.4, 3.2);
    ctx.bezierCurveTo(-8, inner, 5, outer, 13, -1);
    ctx.bezierCurveTo(9.5, bottom, -4, bottom + 1.6, -12.4, 3.2);
    ctx.closePath();
  };
  ctx.save();
  lids();
  ctx.fillStyle = '#3a1a08';
  ctx.fill();
  ctx.clip();
  ctx.translate(lookX * side * 2.6, -0.4 + lookY * 2.4);
  drawPart(ctx, iris);
  ctx.fillStyle = '#0d0705';
  ctx.beginPath();
  ctx.ellipse(0, 0, 1.5 + pupil * 8.4, 8.6 + pupil * 1.8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  ctx.beginPath();
  // The light comes from the same side in both eyes.
  ctx.ellipse(side * -3.8, -4, 2.3, 2.7, 0, 0, TAU);
  ctx.ellipse(side * 3.4, 3.4, 1.1, 1.2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // The lid throws a shadow, and the rim is dark like eyeliner.
  ctx.save();
  lids();
  ctx.clip();
  ctx.strokeStyle = 'rgba(30,10,4,.42)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12.4, 2);
  ctx.bezierCurveTo(-8, inner - 1, 5, outer - 1, 13, -2);
  ctx.stroke();
  ctx.restore();
  lids();
  ctx.strokeStyle = RIM;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-13.6, 4.4);
  ctx.lineTo(-12.4, 3.2);
  ctx.bezierCurveTo(-8, inner, 5, outer, 13, -1);
  ctx.stroke();
}
