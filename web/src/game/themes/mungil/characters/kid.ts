import { mod, TAU } from '../../../render/math';
import { BUTTER, CREAM, LINE, MINT, PINK, RED, ROSE, SCALE, SCALE_SHADE, SKY, WHITE } from '../palette';
import type { Points, SketchPen } from '../pen';
import { drawFace, drawTears } from './face';
import type { KidMood, KidPose } from './kidPoses';
import { drawHead, drawTail, scalePlate } from './pangolin';
import { scatter } from '../../../render/scatter';

export interface Kid {
  readonly mood: KidMood;
  readonly pose: KidPose;
  /** 1 right after a change of mood, then fades. Gives every change a little bounce. */
  readonly pop: number;
  /** 1 right after pressing the remote, then fades. */
  readonly zap: number;
}

const BODY: Points = [0, -78, 20, -72, 31, -46, 38, -10, 36, 16, 0, 20, -36, 16, -38, -10, -31, -46, -20, -72];
const PALE = '#f1f0f7';

function shiver(mood: KidMood, t: number): number {
  return mood.shiver ? Math.sin(t * 70) * mood.shiver : 0;
}

/** The origin is the bottom of the body. Arms are separate so the table can go in between. */
export function drawKidBody(p: SketchPen, { mood, pose, pop }: Kid, t: number): void {
  const beat = Math.abs(Math.sin(t * 7.5));
  const hop = (mood.hop ?? 0) * beat;
  const squash = (mood.hop ?? 0) * 0.004 * (1 - beat * 2) - Math.sin(pop * Math.PI) * 0.09;
  p.at(
    shiver(mood, t),
    0,
    () => {
      if (mood.hides === 'ball') {
        drawBall(p, mood, t);
        drawFeelings(p, mood, pose, -84, t);
        return;
      }
      const breath = Math.sin(t * 2.4) * 1.2;
      if (mood.hides !== 'tail') {
        const lift = pose.tail + Math.sin(t * 13) * (mood.wag ?? 0.03);
        drawTail(p, { x: -20, y: -6 - hop * 0.6, length: 78, width: 34, lift });
      }
      for (const side of [-1, 1]) p.round(side * 17, 17, 13, 7, CREAM, LINE, 2.4);
      p.blob(BODY, SCALE, LINE, 2.7);
      p.oval(pose.turn * 3, -24, 25, 40, CREAM);
      for (const side of [-1, 1]) scalePlate(p, side * 31, -26, 5);
      drawScarf(p, pose.lean);
      const headY = -112 + pose.dip - hop + breath;
      const skin = mood.pale ? PALE : CREAM;
      p.at(pose.lean, headY, () => drawHead(p, { look: mood.look, turn: pose.turn, skin }, t), pose.tilt);
      if (mood.hides === 'tail') drawHuggedTail(p);
      drawFeelings(p, mood, pose, headY, t);
    },
    0,
    1 - squash,
    1 + squash,
  );
}

/** The red and white scarf of an Indonesian scout. */
function drawScarf(p: SketchPen, lean: number): void {
  const x = lean * 0.4;
  p.blob([x - 3, -58, x - 17, -34, x - 7, -36, x + 2, -54], ROSE, LINE, 2);
  p.blob([x + 3, -58, x + 14, -32, x + 5, -33, x - 2, -54], WHITE, LINE, 2);
  p.blob([x - 27, -70, x, -61, x + 27, -70, x + 23, -58, x, -50, x - 23, -58], ROSE, LINE, 2.2);
  p.sketch([x - 24, -62, x, -54, x + 24, -62], WHITE, 3);
}

/** Rolled up. Only the eyes dare to look out. */
function drawBall(p: SketchPen, mood: KidMood, t: number): void {
  const { ctx } = p;
  p.round(0, -48, 60, 53, SCALE, LINE, 2.8);
  for (let row = 0; row < 3; row++) {
    const y = -86 + row * 17;
    const count = 3 + row;
    for (let i = 0; i < count; i++) scalePlate(p, (i - (count - 1) / 2) * 21, y + Math.abs(i - (count - 1) / 2) * 3, 9);
  }
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-4, -33, 40, 18, 0, 0, TAU);
  p.paint('#8c6a68', LINE, 4.6);
  ctx.clip();
  p.oval(-4, -22, 44, 24, PALE);
  p.at(-4, -45, () => drawFace(p, { ...mood.look, mouth: 'none' }, -0.3, t), 0, 0.92);
  ctx.restore();
  // The tail closes the ball. The paws hold on to it.
  p.blob([-60, -34, -40, -16, 0, -9, 34, -14, 54, -30, 62, -26, 46, 0, 6, 12, -40, 6, -60, -14], SCALE, LINE, 2.6);
  for (const x of [-34, -12, 11, 33]) scalePlate(p, x, -1 - Math.abs(x) * 0.12, 7.5);
  for (const x of [-22, 16]) p.round(x, -15, 8, 7, CREAM, LINE, 2.2);
  if (mood.look.crying) p.at(-4, -48, () => drawTears(p, 0, 1, t));
}

/** Holding on to the tail and looking over it. */
function drawHuggedTail(p: SketchPen): void {
  p.blob(
    [-46, -4, -54, -44, -40, -72, -6, -82, 30, -80, 50, -90, 56, -80, 42, -56, 8, -50, -10, -34, -12, 2],
    SCALE,
    LINE,
    2.6,
  );
  scalePlate(p, -33, -34, 9, 0.3);
  scalePlate(p, -24, -58, 9, 0.9);
  scalePlate(p, 4, -66, 8, 1.4);
  scalePlate(p, 30, -68, 6, 1.3);
}

export function drawKidArms(p: SketchPen, { mood, pose, zap }: Kid, t: number): void {
  if (mood.hides === 'ball') return;
  const busy = mood.right === 'pencil' ? Math.sin(t * 9) * 4 : 0;
  const wave = mood.joy === 'party' ? Math.sin(t * 15) * 7 : 0;
  p.at(shiver(mood, t), 0, () => {
    const left = [pose.leftX, pose.leftY - wave] as const;
    const right = [pose.rightX + busy, pose.rightY + wave] as const;
    drawArm(p, -1, left, () => mood.left === 'hanky' && drawHanky(p, left));
    drawArm(p, 1, right, () => {
      if (mood.right === 'remote') p.at(right[0] + 2, right[1] - 4, () => drawRemote(p, zap), wave ? 0.1 : 0.85);
      if (mood.right === 'pencil') drawPencil(p, right);
    });
  });
}

/** `hold` draws what the paw closes around. */
function drawArm(p: SketchPen, side: number, [x, y]: readonly [number, number], hold: () => void): void {
  const elbow = y < -80 ? [side * 50, (y - 50) / 2 + 10] : [side * 42, Math.max(-34, (y - 44) / 2)];
  p.tube([side * 27, -50, ...elbow, x, y], 13, SCALE);
  hold();
  p.round(x, y, 9, 8.4, CREAM, LINE, 2.3);
}

function drawRemote(p: SketchPen, zap: number): void {
  p.tile(-8, -31, 16, 40, 6, '#8fa0d6', LINE, 2.2);
  p.oval(0, -23, 3.6, 3.6, ROSE);
  for (let i = 0; i < 4; i++) p.oval(i % 2 ? 3.4 : -3.4, -13 + Math.floor(i / 2) * 7, 2, 2, WHITE);
  if (zap <= 0.05) return;
  for (let i = 0; i < 3; i++) {
    const r = 9 + i * 8 + (1 - zap) * 9;
    p.arc(0, -31, r, -Math.PI * 0.72, -Math.PI * 0.28, `rgba(236,124,145,${zap})`, 3);
  }
}

function drawPencil(p: SketchPen, [x, y]: readonly [number, number]): void {
  p.at(
    x,
    y,
    () => {
      p.tile(-3.4, -30, 6.8, 30, 2, BUTTER, LINE, 1.9);
      p.tile(-3.4, -36, 6.8, 7, 2.5, PINK, LINE, 1.9);
    },
    0.45,
  );
}

function drawHanky(p: SketchPen, [x, y]: readonly [number, number]): void {
  p.blob([x - 4, y - 14, x + 15, y - 17, x + 19, y + 4, x + 8, y + 15, x - 6, y + 9], WHITE, LINE, 1.9);
  p.sketch([x + 3, y - 9, x + 8, y, x + 5, y + 8], SCALE_SHADE, 1.4);
}

const CONFETTI = [ROSE, BUTTER, MINT, SKY, PINK];

function drawFeelings(p: SketchPen, mood: KidMood, pose: KidPose, headY: number, t: number): void {
  const x = pose.lean;
  if (mood.joy === 'hearts') {
    for (let i = 0; i < 3; i++) {
      const rise = mod(t * 0.5 + i / 3, 1);
      p.heart(x + (i - 1) * 44 + Math.sin(t * 2 + i) * 6, headY - 62 - rise * 34, 9 * (1 - rise) + 2, PINK, LINE, 1.8);
    }
  } else if (mood.joy === 'party') {
    for (let i = 0; i < 10; i++) {
      const [delay, side] = scatter(i);
      const life = mod(t * 0.8 + delay, 1);
      const angle = -Math.PI * (0.1 + 0.8 * side);
      const reach = 58 + life * 58;
      const [cx, cy] = [x + Math.cos(angle) * reach, headY + Math.sin(angle) * reach + life * life * 40];
      const color = CONFETTI[i % CONFETTI.length];
      if (i % 2) p.star(cx, cy, 8 * (1 - life * 0.6), color, LINE, 1.6, t * 4 + i);
      else p.at(cx, cy, () => p.tile(-4, -3, 8, 6, 2, color, LINE, 1.5), t * 6 + i);
    }
  }
  if (mood.sweat) p.drop(x - 47, headY - 34 + mod(t * 0.7, 1) * 12, 6.4);
  if (mood.alarmed) p.at(-66, headY - 46, () => p.shout('!', 0, 0, 44, RED), -0.12, 1 + 0.14 * Math.sin(t * 22));
  if (!mood.says) return;
  const [dx, dy] = mood.saysAt ?? [68, -50];
  const [sayX, sayY] = [x + dx, headY + dy + Math.sin(t * 5) * 1.6];
  if (mood.loud) p.at(sayX + 4, sayY - 6, () => p.shout(mood.says ?? '', 0, 0, 22, ROSE), 0.1);
  else p.at(sayX, sayY, () => p.mutter(mood.says ?? '', 0, 0, 18), 0.08);
}
