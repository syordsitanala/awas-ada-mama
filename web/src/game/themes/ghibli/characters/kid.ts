import { KID_SAYS } from '../../../content/dialogue';
import { TAU } from '../../../render/math';
import type { Shape } from '../brush';
import { AMBER, LINE, PAPER, RED } from '../palette';
import type { CelPen } from '../pen';
import { CALM, drawFace, type Expression } from './face';
import { drawMop, drawNape, KID_HAIR } from './hair';
import { drawArm, type Point } from './limbs';

/** Everything that moves on the kid. Hands are positions; the elbows follow. */
export type KidPose = Expression & {
  lean: number;
  dip: number;
  tilt: number;
  shrug: number;
  bristle: number;
  /** 1 pulls the sarong over the head. */
  hood: number;
  shiver: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  /** Hair and cloth that swing on after the body stops. */
  swing: number;
};

export const KID_REST: KidPose = {
  ...CALM,
  lean: 0,
  dip: 0,
  tilt: 0,
  shrug: 0,
  bristle: 0,
  hood: 0,
  shiver: 0,
  leftX: -40,
  leftY: -5,
  rightX: 52,
  rightY: -14,
  swing: 0,
};

const pose = (changes: Partial<KidPose>): KidPose => ({ ...KID_REST, ...changes });

const WATCHING: Record<string, KidPose> = {
  kucing: pose({
    ...{ lean: 9, dip: -4, tilt: 0.05, turn: 0.8, lid: 1.16, pupil: 1.18, lookX: 0.8, brow: 0.8, blush: 0.9 },
    ...{ open: 0.62, wide: 1.2, smile: 1, leftX: -14, leftY: -8, rightX: 52, rightY: -34 },
  }),
  rumus: pose({
    ...{ lean: -7, dip: 7, tilt: -0.15, turn: -0.05, lid: 0.46, lookX: -0.1, lookY: 0.8, brow: -0.1, frown: -0.35 },
    ...{ smile: -0.45, wide: 0.7, blush: 0.2, leftX: -33, leftY: -84, rightX: 20, rightY: -3 },
  }),
  menantu: pose({
    ...{ lean: 5, tilt: 0.09, turn: 0.65, lid: 0.98, pupil: 1.1, brow: 0.7, frown: -1, blush: 0.8, tears: 1 },
    ...{ open: 0.24, wide: 0.95, smile: -0.8, leftX: -6, leftY: -72, rightX: 50, rightY: -12 },
  }),
  naga: pose({
    ...{ lean: -3, tilt: 0.15, turn: 0.6, lid: 0.62, pupil: 0.8, brow: 0.35, frown: 0.25, smile: -0.4, wide: 0.7 },
    ...{ blush: 0.2, leftX: -20, leftY: -5 },
  }),
  pocong: pose({
    ...{ dip: 6, turn: 0.5, lid: 1.26, pupil: 0.52, brow: 0.9, frown: -1, open: 0.3, wide: 0.8, smile: -0.8 },
    ...{ blush: 0, shrug: 1, hood: 1, shiver: 1.1, leftX: -13, leftY: -62, rightX: 19, rightY: -62 },
  }),
  gosip: pose({
    ...{ lean: 13, dip: -2, tilt: -0.12, turn: 0.85, lid: 1.14, lookX: 1, brow: 1, open: 0.42, wide: 0.55, smile: 0 },
    ...{ leftX: -10, leftY: -7, rightX: 49, rightY: -100 },
  }),
  semut: pose({
    ...{ dip: 9, tilt: 0.1, turn: 0.55, lid: 0.7, pupil: 0.62, brow: 0.2, frown: -0.2, open: 0.24, wide: 0.7 },
    ...{ smile: -0.2, blush: 0.1, leftX: -34, leftY: -4 },
  }),
};

const THRILLED = pose({
  ...{ lean: 11, dip: -12, tilt: 0.04, turn: 0.75, lid: 1.32, pupil: 1.25, lookX: 0.8, brow: 1.2, blush: 1 },
  ...{ open: 1, wide: 1.5, smile: 1, bristle: 0.16, leftX: -56, leftY: -108, rightX: 66, rightY: -104 },
});

const CAUGHT = pose({
  ...{ lean: 10, dip: -8, tilt: 0.08, turn: -0.75, lid: 1.4, pupil: 0.36, lookX: -0.7, brow: 1.2, frown: -1, blush: 0 },
  ...{ open: 0.86, wide: 1.15, smile: -0.8, shrug: 1, bristle: 1, shiver: 1.6 },
  ...{ leftX: -48, leftY: -92, rightX: 58, rightY: -90 },
});

export const HAPPY_KID = pose({
  ...{ tilt: -0.06, turn: 0.1, lid: 0, brow: 1, blush: 1, open: 0.9, wide: 1.4, smile: 1 },
  ...{ leftX: -58, leftY: -110, rightX: 60, rightY: -108 },
});

export interface KidMood {
  readonly channelId: string;
  readonly hot: boolean;
  readonly caught: boolean;
  /** Footsteps can be heard. */
  readonly alarmed: boolean;
}

export function kidPoseFor({ channelId, hot, caught, alarmed }: KidMood): KidPose {
  if (caught) return CAUGHT;
  const base = hot ? THRILLED : (WATCHING[channelId] ?? KID_REST);
  if (!alarmed) return base;
  // Frozen, ears open, eyes on the door.
  return {
    ...base,
    ...{ turn: -0.35, lookX: -1, lookY: 0, lid: 1.2, pupil: 0.74, brow: 1, frown: -0.6, tears: 0 },
    ...{ open: 0.14, wide: 0.75, smile: -0.5, shrug: Math.max(0.6, base.shrug) },
  };
}

const R = 32;
const SHIRT = '#e6d8bb';
const SHIRT_SHADE = '#b3a08e';
const STRIPE = '#3f6b7d';
const STRIPE_SHADE = '#31495f';
const SARONG = '#6f7d4c';
const SARONG_SHADE = '#4b5840';
const SARONG_LIGHT = '#a7a769';

/** The origin is the middle of the table's back edge. The arms are separate: the table goes in between. */
export function drawKidBody(p: CelPen, k: KidPose, t: number, breeze: number): void {
  const breath = Math.sin(t * 2.2) * 1.1;
  const top = -74 + k.dip - k.shrug * 6 - breath;
  p.at(shake(k, t), 0, () => {
    if (k.hood > 0.05) drawHoodBack(p, k, top);
    drawTorso(p, k, top);
    const sway = -breeze * 0.36 + k.swing;
    p.at(
      k.lean * 1.35 + 1,
      top - 41 + k.shrug * 5 - breath * 0.4,
      () => {
        if (k.hood < 0.5) drawNape(p, R, KID_HAIR);
        drawFace(p, { r: R, cheeks: 1 }, k, t);
        if (k.hood < 0.5) drawMop(p, R, KID_HAIR, { sway, bristle: k.bristle, turn: k.turn });
        else drawHoodFront(p, k);
      },
      k.tilt,
    );
  });
}

function shake(k: KidPose, t: number): number {
  return (Math.round(t * 12) % 2 ? 1 : -1) * k.shiver;
}

function drawTorso(p: CelPen, k: KidPose, top: number): void {
  const { ctx } = p;
  const x = k.lean;
  p.cel(
    (c) => c.rect(x - 9, top - 18, 18, 24),
    '#e2b18a',
    '#c08862',
    (c) => c.rect(x - 9, top - 18, 18, 12),
    1.7,
  );
  const torso: Shape = (c) => {
    c.moveTo(x - 13, top - 5);
    c.bezierCurveTo(x - 24, top - 1, x - 40, top, x - 42, top + 18);
    c.quadraticCurveTo(-46, -26, -42, 14);
    c.lineTo(42, 14);
    c.quadraticCurveTo(46, -26, x + 42, top + 18);
    c.bezierCurveTo(x + 40, top, x + 24, top - 1, x + 13, top - 5);
    c.quadraticCurveTo(x, top + 7, x - 13, top - 5);
    c.closePath();
  };
  const shadow: Shape = (c) => {
    c.moveTo(-60, top - 10);
    c.lineTo(x - 16, top - 10);
    c.quadraticCurveTo(-30, -36, -14, 20);
    c.lineTo(-60, 20);
    c.closePath();
  };
  p.cel(torso, SHIRT, SHIRT_SHADE, shadow, 0);
  ctx.save();
  ctx.beginPath();
  torso(ctx);
  ctx.clip();
  const stripes = (color: string) => {
    for (let i = 0; i < 5; i++) {
      const y = top + 13 + i * 15;
      p.curve([x * 0.7 - 50, y - 2, x * 0.5, y + 7, x * 0.7 + 50, y - 2], color, 6.4);
    }
  };
  stripes(STRIPE);
  ctx.beginPath();
  shadow(ctx);
  ctx.clip();
  stripes(STRIPE_SHADE);
  ctx.restore();
  p.path(torso, null, LINE, 1.8);
  p.curve([x - 13, top - 5, x, top + 8, x + 13, top - 5], STRIPE, 4);
  if (k.hood < 0.5) drawSarong(p, k, top);
}

/** Checked cloth over one shoulder and across the chest. Its loose end swings on. */
function drawSarong(p: CelPen, k: KidPose, top: number): void {
  const { ctx } = p;
  const x = k.lean;
  const end = k.swing * 40;
  const band: Shape = (c) => {
    c.moveTo(x - 41, top + 12);
    c.quadraticCurveTo(x - 38, top - 5, x - 21, top - 5);
    c.quadraticCurveTo(x - 6, top + 30, 28, -14);
    c.quadraticCurveTo(38 + end * 0.3, -2, 40 + end, 14);
    c.lineTo(2 + end * 0.4, 14);
    c.quadraticCurveTo(-30, -14, x - 41, top + 12);
    c.closePath();
  };
  p.cel(
    band,
    SARONG,
    SARONG_SHADE,
    (c) => {
      c.moveTo(x - 50, top + 6);
      c.quadraticCurveTo(-28, -18, 4, 20);
      c.lineTo(20, 20);
      c.quadraticCurveTo(-14, -20, x - 31, top - 2);
      c.closePath();
    },
    0,
  );
  ctx.save();
  ctx.beginPath();
  band(ctx);
  ctx.clip();
  for (let i = -1; i < 7; i++) {
    const at = i * 11;
    p.line([x - 46 + at, top + 20 + at * 0.5, x - 16 + at, top - 10 + at], SARONG_LIGHT, i % 2 ? 1.2 : 2.6);
  }
  p.curve([x - 35, top + 2, -12, -20, 22, 14], '#c9a552', 1.4);
  p.curve([x - 27, top - 2, 0, -22, 34, 14], '#39482f', 2);
  ctx.restore();
  p.path(band, null, LINE, 1.7);
}

function drawHoodBack(p: CelPen, k: KidPose, top: number): void {
  const x = k.lean * 1.35;
  const crown = top - 41 - R * 1.42 * k.hood;
  const cloth: Shape = (c) => {
    c.moveTo(-58, 14);
    c.bezierCurveTo(-60, -40, x - 56, crown, x, crown);
    c.bezierCurveTo(x + 56, crown, 60, -40, 58, 14);
    c.closePath();
  };
  p.cel(cloth, SARONG_SHADE, '#36422f', (c) => c.rect(-70, -200, 46, 240), 1.8);
}

/** The rim of the cloth around the face. */
function drawHoodFront(p: CelPen, k: KidPose): void {
  const { ctx } = p;
  const size = 0.6 + 0.4 * k.hood;
  const rim: Shape = (c) => {
    c.moveTo(-R * 1.36 * size, R * 1.35);
    c.bezierCurveTo(-R * 1.7 * size, -R * 0.7, -R * 0.9 * size, -R * 1.52 * size, 0, -R * 1.52 * size);
    c.bezierCurveTo(R * 0.9 * size, -R * 1.52 * size, R * 1.7 * size, -R * 0.7, R * 1.36 * size, R * 1.35);
    c.quadraticCurveTo(R * 0.6, R * 1.0, R * 0.74, R * 0.66);
    c.bezierCurveTo(R * 1.05, R * 0.1, R * 0.86, -R * 0.62, 0, -R * 0.66);
    c.bezierCurveTo(-R * 0.86, -R * 0.62, -R * 1.05, R * 0.1, -R * 0.74, R * 0.66);
    c.quadraticCurveTo(-R * 0.6, R * 1.0, -R * 1.36 * size, R * 1.35);
    c.closePath();
  };
  p.cel(rim, SARONG, SARONG_SHADE, (c) => c.rect(-R * 2, -R * 2, R * 1.55, R * 4), 0);
  ctx.save();
  ctx.beginPath();
  rim(ctx);
  ctx.clip();
  for (let i = -5; i <= 5; i++) {
    const x = i * R * 0.34;
    p.line([x, -R * 1.7, x * 1.5, R * 1.6], SARONG_LIGHT, i % 2 ? 1.2 : 2.6);
    p.curve([-R * 2, i * R * 0.34, 0, i * R * 0.34 - R * 0.4, R * 2, i * R * 0.34], i % 2 ? '#c9a552' : '#39482f', 1.6);
  }
  ctx.restore();
  p.path(rim, null, LINE, 1.8);
}

export interface KidHands {
  readonly channelId: string;
  /** Goes from 1 to 0 after pressing the remote. */
  readonly zap: number;
}

export function drawKidArms(p: CelPen, k: KidPose, t: number, { channelId, zap }: KidHands): void {
  const breath = Math.sin(t * 2.2) * 1.1;
  const top = -74 + k.dip - k.shrug * 6 - breath;
  const writing = channelId === 'rumus' && k.bristle < 0.4;
  const spread = k.bristle > 0.4;
  // The hand is empty when it is busy with something else.
  const holdsRemote = !spread && channelId !== 'pocong' && channelId !== 'gosip';
  const scribble = writing ? Math.sin(t * 8) * 3.2 : 0;
  const left: Point = [k.leftX, k.leftY];
  const right: Point = [k.rightX + scribble, k.rightY - zap * 7];
  const arm = {
    width: 11.5,
    upper: 37,
    lower: 36,
    spread,
    sleeve: { color: SHIRT, shade: SHIRT_SHADE, width: 21, length: 0.74, stripe: STRIPE },
  };
  p.at(shake(k, t), 0, () => {
    drawArm(p, [k.lean * 0.9 - 32, top + 13], left, { ...arm, side: -1 });
    if (writing) drawPencil(p, right);
    else if (holdsRemote) p.at(right[0], right[1], () => drawRemote(p, zap), 0.62);
    drawArm(p, [k.lean * 0.9 + 32, top + 13], right, { ...arm, side: 1 });
  });
}

function drawPencil(p: CelPen, [x, y]: Point): void {
  p.at(
    x,
    y,
    () => {
      p.box(-2.2, -24, 4.4, 28, 1.4, '#d9a441', LINE, 1.3);
      p.poly([-2.2, 4, 2.2, 4, 0, 10], '#f0dcb4', LINE, 1.2);
    },
    0.55,
  );
}

function drawRemote(p: CelPen, zap: number): void {
  p.box(-6, -29, 12, 35, 3.4, '#39405e', LINE, 1.7);
  p.box(-4.6, -27.6, 3, 32, 1.4, 'rgba(255,255,255,.14)');
  p.oval(0, -23, 2.5, 2.5, zap > 0.1 ? '#ffd98a' : AMBER);
  for (let i = 0; i < 4; i++) p.oval(i % 2 ? 2.4 : -2.4, -15 + Math.floor(i / 2) * 6, 1.4, 1.4, '#a9b4c6');
}

const YELLS: Record<string, string> = { pocong: KID_SAYS.scared, gosip: KID_SAYS.gossip, menantu: KID_SAYS.drama };

/** The mark over the head and what the kid blurts out. */
export function drawKidVoice(p: CelPen, k: KidPose, t: number, { channelId, hot, caught, alarmed }: KidMood): void {
  const top = -74 + k.dip;
  if (alarmed && !caught) {
    p.at(
      k.lean - 54,
      top - 62,
      () => p.text('!', 0, 14, 42, RED, { face: 'display', stroke: PAPER, strokeWidth: 7 }),
      -0.12,
      1 + 0.12 * Math.sin(t * 20),
    );
  }
  const word = caught ? KID_SAYS.caught : hot ? KID_SAYS.hot : YELLS[channelId];
  if (!word || (alarmed && !caught)) return;
  const loud = caught || hot;
  p.at(
    k.lean + 62,
    top - 74 + Math.sin(t * 4) * 1.5,
    () => p.text(word, 0, 0, loud ? 22 : 16, PAPER, { face: 'display', stroke: LINE, strokeWidth: loud ? 6 : 4.5 }),
    0.1,
  );
}

/** Seen from far away, for the big pictures. */
export function drawTinyKid(p: CelPen, x: number, y: number, size: number, t: number): void {
  p.at(
    x,
    y,
    () => {
      const wave = Math.sin(t * 5) * 0.3;
      p.line([3, -3, 8 + wave * 4, -11], '#e2b18a', 2.4);
      p.box(-4.5, -5, 9, 9, 3, SHIRT);
      p.rect(-4.5, -3, 9, 1.6, STRIPE);
      p.rect(-4.5, 0.4, 9, 1.6, STRIPE);
      p.path((c) => c.ellipse(0, -9.4, 4.6, 4.8, 0, 0, TAU), '#e8b98f');
      p.path((c) => c.ellipse(-0.2, -11.4, 5.1, 3.7, 0, Math.PI * 0.95, TAU * 1.02), KID_HAIR.color);
    },
    0,
    size,
  );
}
