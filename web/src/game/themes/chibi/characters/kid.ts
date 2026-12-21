import { KID_SAYS } from '../../../content/dialogue';
import { mod, TAU } from '../../../render/math';
import { INK, KID_HAIR, PAJAMA, PINK, SKIN, WHITE, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import { BANGS, drawHairTop, hairBack } from './hair';
import { drawHead, type HeadPart, type Look } from './head';

export type KidArms = 'rest' | 'write' | 'cheer' | 'hero' | 'face';

export interface KidPose extends Look {
  readonly arms?: KidArms;
  /** Height of the excited hops. */
  readonly hop?: number;
  /** Size of the nervous shiver. */
  readonly shiver?: number;
  readonly effect?: 'love' | 'spark' | 'sweat';
  readonly say?: string;
  readonly sayAt?: readonly [number, number];
  /** The kid hears footsteps. */
  readonly alarmed?: boolean;
  /** Fades from 1 to 0 after pressing the remote. */
  readonly zap?: number;
}

const HEAD = 54;
const SLEEVE = 15;
const OUTLINE = 2.6;

const back = hairBack(KID_HAIR);
const front: HeadPart = (p, r, line, t) => {
  const sway = Math.sin(t * 3) * r * 0.06;
  p.path(
    (c) => {
      c.moveTo(-r * 0.12, -r);
      c.quadraticCurveTo(r * 0.02 + sway, -r * 1.62, r * 0.44 + sway, -r * 1.5);
      c.quadraticCurveTo(r * 0.2 + sway, -r * 1.36, r * 0.2, -r);
      c.closePath();
    },
    KID_HAIR,
    INK,
    line,
  );
  drawHairTop(p, r, BANGS, KID_HAIR, line);
};

/** What the kid feels about each show. */
export function kidPoseFor(channelId: string, hot: boolean): KidPose {
  switch (channelId) {
    case 'kucing':
      return hot
        ? {
            eye: 'star',
            mouth: 'smile',
            mouthSize: 0.25,
            blush: 0.75,
            hop: 9,
            arms: 'cheer',
            effect: 'spark',
            say: KID_SAYS.hot,
          }
        : { eye: 'star', mouth: 'smile', blush: 0.6, hop: 3, arms: 'cheer', effect: 'love' };
    case 'rumus':
      return {
        eye: 'half',
        mouth: 'flat',
        lookX: -0.2,
        lookY: 0.8,
        arms: 'write',
        effect: 'sweat',
        say: KID_SAYS.study,
      };
    case 'menantu':
      return { eye: 'cry', tears: true, mouth: 'wave', brow: 'up', say: KID_SAYS.drama };
    case 'naga':
      return { eye: 'flat', mouth: 'flat', effect: 'sweat', say: KID_SAYS.puzzled };
    case 'pocong':
      return { eye: 'blank', mouth: 'wave', pale: true, brow: 'up', arms: 'face', shiver: 1.6, say: KID_SAYS.scared };
    case 'gosip':
      return { eye: 'open', mouth: 'o', brow: 'up', lookX: 1, say: KID_SAYS.gossip };
    default:
      return { eye: 'swirl', mouth: 'wave', say: KID_SAYS.static };
  }
}

export const KID_CAUGHT: KidPose = {
  eye: 'blank',
  mouth: 'scream',
  mouthSize: 0.23,
  pale: true,
  brow: 'up',
  arms: 'face',
  shiver: 2.4,
  say: KID_SAYS.caught,
};

function shiverOf(pose: KidPose, t: number): number {
  return pose.shiver ? Math.sin(t * 60) * pose.shiver : 0;
}

/** The origin is the bottom of the body. Arms are separate so the table can go in between. */
export function drawKidBody(p: ChibiPen, t: number, pose: KidPose): void {
  const bob = Math.sin(t * 2.4) * 1.5 - Math.abs(Math.sin(t * 7.5)) * (pose.hop ?? 0);
  p.at(shiverOf(pose, t), 0, () => {
    p.path(
      (c) => {
        c.moveTo(-26, -74 + bob);
        c.quadraticCurveTo(-47, -34, -43, 16);
        c.lineTo(43, 16);
        c.quadraticCurveTo(47, -34, 26, -74 + bob);
        c.closePath();
      },
      PAJAMA,
      INK,
      3.2,
    );
    p.path((c) => {
      c.moveTo(-25, -70 + bob);
      c.quadraticCurveTo(-45, -34, -41, 14);
      c.lineTo(-25, 14);
      c.quadraticCurveTo(-31, -30, -15, -70 + bob);
      c.closePath();
    }, 'rgba(214,110,40,.32)');
    p.star(-8, -30, 6, '#fff6d6', null, 0, 0.2);
    p.star(18, -14, 6, '#fff6d6', null, 0, -0.2);
    p.star(-18, -4, 5, '#fff6d6');
    p.star(22, -42, 4.5, '#fff6d6');
    p.poly([-17, -72 + bob, 0, -55 + bob, 17, -72 + bob], WHITE, INK, 2.4);

    const look = { iris: '#8a4f2c', irisLight: '#ffcf8a', turn: 1, spin: t * 2, blink: t % 3.6 < 0.12, back, front };
    p.at(
      0,
      -120 + bob * 1.3,
      () => drawHead(p, HEAD, t, { ...look, ...pose, lookX: pose.lookX ?? 0.8 }),
      Math.sin(t * 2.4) * 0.02,
    );
    drawFeelings(p, t, pose);
  });
}

export function drawKidArms(p: ChibiPen, t: number, pose: KidPose): void {
  const wave = Math.sin(t * 9);
  p.at(shiverOf(pose, t), 0, () => {
    switch (pose.arms) {
      case 'face':
        for (const side of [-1, 1]) {
          p.limb([side * 32, -50, side * 66, -60, side * 47, -86], SLEEVE, PAJAMA, OUTLINE);
          p.oval(side * 45, -90, 10.5, 10.5, SKIN, INK, 2.8);
        }
        return;
      case 'write':
        drawWritingHand(p, t);
        break;
      case 'cheer':
        p.limb([-32, -54, -72, -52, -70, -98 + wave * 5], SLEEVE, PAJAMA, OUTLINE);
        p.oval(-70, -102 + wave * 5, 10.5, 10, SKIN, INK, 2.8);
        break;
      default:
        p.limb([-32, -54, -62, -28, -40, -2], SLEEVE, PAJAMA, OUTLINE);
        p.oval(-38, 0, 9.5, 9, SKIN, INK, 2.8);
    }
    drawRemoteHand(p, pose, wave);
  });
}

function drawWritingHand(p: ChibiPen, t: number): void {
  const x = -26 + Math.sin(t * 11) * 5;
  const y = -2 + Math.cos(t * 22) * 1.2;
  p.at(
    x + 3,
    y - 3,
    () => {
      p.box(-3.2, -26, 6.4, 30, 2, YELLOW, INK, 2);
      p.poly([-3.2, 4, 3.2, 4, 0, 11], '#ffe9cf', INK, 2);
      p.box(-3.2, -31, 6.4, 7, 2, '#ff8fa0', INK, 2);
    },
    0.5,
  );
  p.limb([-32, -54, -62, -26, x, y], SLEEVE, PAJAMA, OUTLINE);
  p.oval(x, y, 9.5, 9, SKIN, INK, 2.8);
}

function drawRemoteHand(p: ChibiPen, pose: KidPose, wave: number): void {
  const hero = pose.arms === 'hero';
  const x = hero ? 70 : 66;
  const y = hero ? -100 + wave * 3 : -60 + (pose.arms === 'cheer' ? wave * 3 : 0);
  p.limb(hero ? [32, -54, 74, -52, x, y] : [32, -54, 60, -40, x, y], SLEEVE, PAJAMA, OUTLINE);

  p.at(x + 2, y - 4, () => drawRemote(p, pose.zap ?? 0), hero ? 0.15 : 1);
  p.oval(x, y, 10, 9.5, SKIN, INK, 2.8);
}

function drawRemote(p: ChibiPen, zap: number): void {
  p.box(-9, -32, 18, 44, 6, '#4b4f7a', INK, 2.8);
  p.oval(0, -23, 3.8, 3.8, '#ff5d7a');
  for (let i = 0; i < 4; i++) p.oval(i % 2 ? 3.8 : -3.8, -13 + Math.floor(i / 2) * 7, 2.3, 2.3, '#cfd6f5');
  if (zap <= 0.05) return;
  for (let i = 0; i < 3; i++) {
    p.arc(0, -32, 9 + i * 8 + (1 - zap) * 9, -Math.PI * 0.72, -Math.PI * 0.28, `rgba(255,243,107,${zap})`, 3.4);
  }
}

function drawDrop(p: ChibiPen, x: number, y: number, size: number): void {
  p.path(
    (c) => {
      c.moveTo(x, y - size * 1.3);
      c.quadraticCurveTo(x + size * 1.3, y + size * 0.4, x, y + size);
      c.quadraticCurveTo(x - size * 1.3, y + size * 0.4, x, y - size * 1.3);
      c.closePath();
    },
    '#a9e4ff',
    INK,
    2.2,
  );
}

function drawFeelings(p: ChibiPen, t: number, pose: KidPose): void {
  if (pose.effect === 'love') {
    for (let i = 0; i < 3; i++) {
      const rise = mod(t * 0.5 + i / 3, 1);
      p.heart((i - 1) * 46 + Math.sin(t * 2 + i) * 6, -188 - rise * 34, 9 * (1 - rise) + 2, PINK, INK, 2);
    }
  } else if (pose.effect === 'spark') {
    for (let i = 0; i < 7; i++) {
      const angle = (i * TAU) / 7 + t * 1.4;
      const size = 11 + 5 * Math.sin(t * 8 + i);
      p.sparkle(Math.cos(angle) * 88, -122 + Math.sin(angle) * 78, size, i % 2 ? '#fff36b' : WHITE);
    }
  } else if (pose.effect === 'sweat') {
    drawDrop(p, -50, -158 + mod(t * 0.6, 1) * 14, 8);
  }
  if (pose.alarmed) p.at(-66, -170, () => p.shout('!', 0, 0, 44, YELLOW, 12), 0, 1 + 0.15 * Math.sin(t * 22));
  const { say } = pose;
  if (say) {
    const [x, y] = pose.sayAt ?? [66, -172];
    p.at(x, y + Math.sin(t * 5) * 2, () => p.shout(say, 0, 0, 18, WHITE, 6), 0.1);
  }
}
