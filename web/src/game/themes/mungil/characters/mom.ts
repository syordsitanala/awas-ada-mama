import { mod } from '../../../render/math';
import { BLUE, BUTTER, CREAM, LINE, PINK, ROSE, SCALE, WHITE } from '../palette';
import type { Points, SketchPen } from '../pen';
import type { Look } from './face';
import { drawHead, drawTail, scalePlate } from './pangolin';

export type MomMood = 'suspicious' | 'happy' | 'watching' | 'scared' | 'furious';

interface MomPose {
  readonly look: Look;
  readonly turn: number;
  readonly lean?: number;
  readonly tilt?: number;
  readonly skin?: string;
  readonly shiver?: number;
  /** Paws, from her feet. */
  readonly left: readonly [number, number];
  readonly right: readonly [number, number];
}

const POSES: Record<MomMood, MomPose> = {
  suspicious: {
    look: { eyes: 'doubt', mouth: 'frown', brows: 'angry', lashes: true },
    ...{ turn: 0.9, lean: 7, tilt: 0.09, left: [-46, -56], right: [30, -112] },
  },
  happy: {
    look: { eyes: 'happy', mouth: 'laugh', lashes: true },
    ...{ turn: 0.5, tilt: -0.05, left: [-10, -84], right: [16, -84] },
  },
  watching: {
    look: { eyes: 'shine', mouth: 'o', brows: 'raised', lashes: true },
    ...{ turn: 1, lean: 9, tilt: 0.05, left: [-44, -58], right: [42, -118] },
  },
  scared: {
    look: { eyes: 'shock', mouth: 'wave', brows: 'worried' },
    ...{ turn: 0.6, tilt: -0.04, shiver: 1.4, skin: '#f1f0f7', left: [-30, -122], right: [40, -122] },
  },
  furious: {
    look: { eyes: 'rage', mouth: 'scream' },
    ...{ turn: 0.7, lean: 10, tilt: 0.04, shiver: 1.5, skin: '#ffc9bd', left: [-50, -50], right: [66, -146] },
  },
};

const GOWN: Points = [
  ...[0, -114, 24, -108, 42, -78, 57, -36, 55, -10, 0, -4],
  ...[-55, -10, -57, -36, -42, -78, -24, -108],
];

/** Mama has her own taste in television. */
export function momMoodFor(channelId: string): MomMood {
  if (channelId === 'rumus') return 'happy';
  if (channelId === 'menantu' || channelId === 'gosip') return 'watching';
  return channelId === 'pocong' ? 'scared' : 'suspicious';
}

/** The origin is between her feet. */
export function drawMom(p: SketchPen, mood: MomMood, t: number): void {
  const { lean = 0, tilt = 0, shiver = 0, left, right } = POSES[mood];
  const furious = mood === 'furious';
  const bob = furious ? 0 : Math.sin(t * 2.6) * 1.6;
  p.at(Math.sin(t * 62) * shiver, 0, () => {
    if (furious) drawAnger(p, t);
    drawTail(p, { x: -34, y: -18, length: 96, width: 44, lift: furious ? 0.9 + Math.sin(t * 20) * 0.08 : 0.35 });
    for (const side of [-1, 1]) {
      p.round(side * 19, -3, 16, 7.4, furious && side > 0 ? CREAM : BLUE, LINE, 2.4);
      if (!furious || side < 0) p.sketch([side * 19 - 8, -4, side * 19, -10, side * 19 + 8, -4], WHITE, 3);
    }
    drawGown(p);
    drawArm(p, -1, left);
    p.at(lean, -152 + bob, () => drawMomHead(p, mood, t), tilt);
    if (furious) p.at(right[0], right[1], () => drawSandal(p), 0.35 + Math.sin(t * 17) * 0.28);
    drawArm(p, 1, right);
    if (mood === 'happy') drawPetals(p, t);
  });
}

/** The origin is the middle of her face. */
export function drawMomHead(p: SketchPen, mood: MomMood, t: number): void {
  const { look, turn, skin = CREAM } = POSES[mood];
  const furious = mood === 'furious';
  drawBun(p, furious, t);
  drawHead(p, { look, turn, bristle: furious ? 1 : 0, skin }, t);
  p.flower(-40, -30, 9, WHITE, LINE);
}

function drawArm(p: SketchPen, side: number, [x, y]: readonly [number, number]): void {
  const elbowY = y < -100 ? Math.min(-70, y / 2 - 10) : -66;
  p.tube([side * 29, -95, side * 51, elbowY, x, y], 14, SCALE);
  p.round(x, y, 10.5, 9.6, CREAM, LINE, 2.4);
}

/** House dress with dots, and the apron. */
function drawGown(p: SketchPen): void {
  p.blob(GOWN, PINK, LINE, 2.7);
  for (const [x, y] of [
    [-44, -30],
    [-36, -56],
    [-27, -88],
    [44, -28],
    [38, -56],
    [28, -88],
    [-49, -14],
    [49, -13],
  ]) {
    p.oval(x, y, 3.4, 3.4, WHITE);
  }
  p.blob([-17, -96, 0, -93, 17, -96, 25, -62, 32, -22, 0, -14, -32, -22, -25, -62], CREAM, LINE, 2.2);
  p.sketch([-15, -48, -13, -32, 0, -28, 13, -32, 15, -48], LINE, 1.9);
  p.sketch([-15, -48, 0, -46, 15, -48], LINE, 1.9);
  p.heart(0, -38, 5.4, ROSE);
}

/** Scales tied up like hair. */
function drawBun(p: SketchPen, furious: boolean, t: number): void {
  const y = -56 - (furious ? 6 + Math.sin(t * 30) * 1.5 : 0);
  p.round(0, y, 25, 19, SCALE, LINE, 2.6);
  for (const x of [-11, 0, 11]) scalePlate(p, x, y - 4 - Math.abs(x) * 0.2, 6);
  p.sketch([-18, y + 13, 0, y + 17, 18, y + 13], ROSE, 5);
}

function drawSandal(p: SketchPen): void {
  p.tile(-13, -50, 26, 56, 13, BLUE, LINE, 2.6);
  p.sketch([-9, -16, 0, -34, 9, -16], WHITE, 4.6);
}

/** Pencil scribbles and steam. */
function drawAnger(p: SketchPen, t: number): void {
  const glow = p.ctx.createRadialGradient(6, -120, 50, 6, -120, 168);
  glow.addColorStop(0, 'rgba(255,120,120,.6)');
  glow.addColorStop(0.6, 'rgba(255,140,130,.32)');
  glow.addColorStop(1, 'rgba(255,150,140,0)');
  p.rect(-165, -290, 340, 340, glow);
  for (const side of [-1, 1]) {
    const life = mod(t * 1.7 + (side > 0 ? 0.5 : 0), 1);
    const [x, y, r] = [10 + side * (66 + life * 26), -176 - life * 16, 7 + life * 8];
    p.ctx.globalAlpha = 1 - life;
    p.puff(
      [
        [x, y, r],
        [x + side * r, y - r * 0.4, r * 0.8],
        [x + side * r * 0.6, y + r * 0.6, r * 0.7],
      ],
      WHITE,
    );
    p.ctx.globalAlpha = 1;
  }
}

function drawPetals(p: SketchPen, t: number): void {
  for (let i = 0; i < 3; i++) {
    const rise = mod(t * 0.45 + i / 3, 1);
    p.ctx.globalAlpha = Math.sin(rise * Math.PI);
    p.flower(-46 + i * 46 + Math.sin(t * 2 + i) * 5, -196 - rise * 26, 7, i % 2 ? PINK : BUTTER, LINE);
    p.ctx.globalAlpha = 1;
  }
}
