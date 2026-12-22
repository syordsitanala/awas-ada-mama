import { clamp, lerp, mod, smooth } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { laserAt } from '../laser';
import { AMBER, CREAM, RED } from '../palette';
import { drawPart } from '../parts';
import type { FilmPen } from '../pen';
import { drawArm, type Half, type Point } from './arms';
import { drawHead, type Cast, type HeadPose } from './cat';
import type { KidMood, KidPose } from './kidPoses';
import { drawTail } from './limbs';

/** Where the kid sits. */
export const KID = { x: 470, y: 404, size: 0.86 } as const;
const HEAD_Y = -143;

export interface Kid {
  readonly mood: KidMood;
  readonly pose: KidPose;
  /** 1 right after pressing the remote, then fades. */
  readonly zap: number;
}

/** The laser, seen from the middle of the kid's body. */
function dotFor(t: number): Point {
  const [x, y] = laserAt(t);
  return [(x - KID.x) / KID.size, (y - KID.y) / KID.size];
}

function shiver({ shiver = 0 }: KidMood, beat: number): number {
  return shiver * (Math.floor(beat * 12) % 2 ? 1 : -1);
}

/** Nodding off, then waking up as if nothing happened. From 0 to 1. */
function sleepiness(beat: number): number {
  const phase = mod(beat * 0.26, 1);
  return phase < 0.82 ? smooth(phase / 0.82) : 0;
}

function headOf({ mood, pose }: Kid, beat: number): HeadPose {
  const head: HeadPose = { ...pose };
  if (mood.dozing) {
    const nap = sleepiness(beat);
    head.open = lerp(pose.open + 0.16, 0.05, nap);
    head.wigY += nap * 4;
  } else if (!mood.alarmed && !mood.bristling && mod(beat, 4.1) < 0.13) {
    head.open = 0.05;
  }
  if (mood.follows === 'ants') {
    const sweep = mod(beat * 0.55, 2);
    head.lookX = sweep < 1.7 ? lerp(-0.5, 1, sweep / 1.7) : -0.5;
    head.lookY = 0.35 + 0.3 * Math.sin(beat * 7);
    head.turn = pose.turn + head.lookX * 0.4;
  }
  if (mood.follows === 'laser') {
    const [x, y] = dotFor(beat);
    head.lookX = clamp((x - pose.lean) / 90, -1, 1);
    head.lookY = clamp((y - HEAD_Y) / 80, -1, 1);
    head.turn = clamp((x - pose.lean) / 130, -0.6, 1);
  }
  if (mood.alarmed) head.earR += Math.sin(beat * 40) * 0.06;
  return head;
}

/** The origin is the bottom of the body. The paws are separate so the table can go in between. */
export function drawKidBody(p: FilmPen, cast: Cast, kid: Kid, t: number): void {
  const { ctx } = p;
  const { mood, pose } = kid;
  const beat = onTwos(t);
  const breath = Math.sin(beat * 2.2);
  const wag = Math.sin(beat * (mood.paws === 'swat' ? 15 : 3.4)) * (mood.wag ?? 0.03);
  const nap = mood.dozing ? sleepiness(beat) : 0;
  p.at(shiver(mood, beat), 0, () => {
    drawTail(ctx, cast, {
      ...{ x: -46, y: -20, length: 112, from: pose.tail + wag * 0.4, curl: pose.curl + wag * 2.4, fat: pose.puff },
    });
    p.at(0, -104, () => drawPart(ctx, cast.shirt), 0, 1, 1 + breath * 0.008);
    drawArms(p, cast, kid, 'upper', beat);
    const [x, y] = [pose.lean - nap * 5, HEAD_Y + pose.dip + breath * 1.1 + nap * 15];
    const options = {
      wig: cast.bowlCut,
      bristling: mood.bristling,
      over: () => mood.crying && drawTears(p, pose.turn, t),
    };
    p.at(x, y, () => drawHead(ctx, cast, headOf(kid, beat), options), pose.tilt - nap * 0.1);
    if (mood.boxed) drawBoxed(p, cast);
    drawWords(p, mood, x, y, t);
  });
}

/** If I fits, I sits. */
function drawBoxed(p: FilmPen, cast: Cast): void {
  p.at(0, -88, () => drawPart(p.ctx, cast.box));
  for (const side of [-1, 1]) p.at(side * 48, -86, () => drawPart(p.ctx, cast.foot), side * 0.08, 0.72);
}

/** Two waterfalls on a face that does not care. */
function drawTears(p: FilmPen, turn: number, t: number): void {
  for (const side of [-1, 1]) {
    const x = side * 25 + turn * 6;
    const stream = p.ctx.createLinearGradient(0, 0, 0, 58);
    stream.addColorStop(0, 'rgba(190,232,255,.95)');
    stream.addColorStop(1, 'rgba(140,205,245,.5)');
    p.path((c) => {
      c.moveTo(x - 5, 0);
      c.quadraticCurveTo(x + 1, 3, x + 6, 0);
      c.bezierCurveTo(x + side * 3 + 6, 18, x + side * 4 + 8, 40, x + side * 2 + 6, 56);
      c.lineTo(x + side * 2 - 6, 56);
      c.bezierCurveTo(x + side * 4 - 8, 40, x + side * 3 - 6, 18, x - 5, 0);
    }, stream);
    for (let i = 0; i < 3; i++) {
      const fall = mod(t * 1.5 + i / 3 + side * 0.2, 1);
      p.oval(x + side * 3, 4 + fall * 50, 1.6, 4.6, 'rgba(255,255,255,.85)');
      p.oval(x + side * 4 + Math.sin(i * 9) * 7, 58 + fall * 30, 2.4, 3.4, `rgba(190,232,255,${0.9 - fall * 0.9})`);
    }
  }
}

/** Love, slightly out of focus. */
function drawHearts(p: FilmPen, x: number, y: number, t: number): void {
  for (let i = 0; i < 4; i++) {
    const rise = mod(t * 0.36 + i / 4, 1);
    const alpha = Math.sin(rise * Math.PI) * 0.62;
    const side = (i % 2 ? 1 : -1) * (62 + ((i * 17) % 30));
    p.heart(x + side + Math.sin(t * 1.7 + i) * 7, y - 34 - rise * 70, 9 + i * 2, `rgba(255,140,150,${alpha})`);
  }
}

function drawWords(p: FilmPen, mood: KidMood, x: number, y: number, t: number): void {
  if (mood.purring) drawHearts(p, x, y, t);
  if (mood.alarmed) p.at(x - 78, y - 56, () => p.shout('!', 0, 0, 58, RED), -0.12, 1 + 0.13 * Math.sin(t * 22));
  if (!mood.says) return;
  const bob = Math.sin(t * 4) * 1.6;
  if (mood.loud) p.at(x + 86, y - 70 + bob, () => p.shout(mood.says ?? '', 0, 0, 27, AMBER), 0.1);
  else p.at(x + 96, y - 52 + bob, () => p.mutter(mood.says ?? '', 0, 0, 20, CREAM), 0.05);
}

/** Everything in front of the table. */
export function drawKidArms(p: FilmPen, cast: Cast, kid: Kid, t: number): void {
  const beat = onTwos(t);
  p.at(64, 6, () => drawPart(p.ctx, cast.remote), 1.1, 0.92);
  p.at(shiver(kid.mood, beat), 0, () => drawArms(p, cast, kid, 'lower', beat));
}

function drawArms(p: FilmPen, cast: Cast, kid: Kid, half: Half, beat: number): void {
  if (kid.mood.boxed) return;
  const { left, right } = pawsOf(kid, beat);
  p.at(kid.pose.lean * 0.4, 0, () => {
    if (half === 'lower' && kid.mood.paws === 'write') {
      p.at(right[0] - 6, right[1] + 2, () => drawPart(p.ctx, cast.pencil), -0.72, 1.1);
    }
    drawArm(p.ctx, cast.shirtArm, half, -1, [-46, -79], left);
    drawArm(p.ctx, cast.shirtArm, half, 1, [46, -79], right);
  });
}

function pawsOf({ mood, pose, zap }: Kid, beat: number): { readonly left: Point; readonly right: Point } {
  const left: [number, number] = [pose.leftX, pose.leftY];
  const right: [number, number] = [pose.rightX, pose.rightY];
  if (mood.paws === 'knead') {
    const push = Math.sin(beat * 7);
    left[1] += Math.max(0, push) * 11 - 6;
    right[1] += Math.max(0, -push) * 11 - 6;
  } else if (mood.paws === 'write') {
    right[0] += Math.sin(beat * 8) * 3.4 * (1 - sleepiness(beat));
  } else if (mood.paws === 'swat') {
    const [x, y] = dotFor(beat - 0.1);
    const near = Math.floor(beat * 6) % 2;
    right[0] = clamp(x, 8, 104);
    right[1] = clamp(y, -128, -8) - near * 14;
    left[1] -= near * 22;
  }
  if (zap > 0) {
    const press = smooth(clamp(zap * 1.6, 0, 1));
    right[0] = lerp(right[0], 62, press);
    right[1] = lerp(right[1], -8, press);
  }
  return { left, right };
}
