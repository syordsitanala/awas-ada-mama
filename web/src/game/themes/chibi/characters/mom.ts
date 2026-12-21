import { DRESS, INK, MOM_HAIR, SKIN, WHITE, YELLOW } from '../palette';
import type { ChibiPen } from '../pen';
import { hairBack, hairTop, PARTED, rollers } from './hair';
import { drawHead, type Look } from './head';

export type MomMood = 'suspicious' | 'happy' | 'watching' | 'scared' | 'furious';

const HEAD = 50;
const SANDAL = '#5ac0ee';

const LOOKS: Record<MomMood, Look> = {
  suspicious: { eye: 'sus', mouth: 'frown', brow: 'flat' },
  happy: { eye: 'happy', mouth: 'smile', blush: 0.6 },
  watching: { eye: 'star', mouth: 'o', blush: 0.6 },
  scared: { eye: 'blank', mouth: 'wave', brow: 'up', pale: true },
  furious: { eye: 'rage', mouth: 'scream', brow: 'down', mouthSize: 0.25, skin: '#ffbda4', blush: 0.7 },
};

const back = hairBack(MOM_HAIR, true);
const front = hairTop(PARTED, MOM_HAIR, rollers);

/** Mama has her own taste in television. */
export function momMoodFor(channelId: string): MomMood {
  if (channelId === 'rumus') return 'happy';
  if (channelId === 'menantu' || channelId === 'gosip') return 'watching';
  return channelId === 'pocong' ? 'scared' : 'suspicious';
}

/** The origin is between her feet. */
export function drawMom(p: ChibiPen, t: number, mood: MomMood): void {
  const furious = mood === 'furious';
  const look = LOOKS[mood];
  const skin = look.skin ?? SKIN;
  const bob = furious ? Math.sin(t * 38) * 1.6 : Math.sin(t * 2.6) * 1.6;

  if (furious) {
    p.star(0, -112, 132 + Math.sin(t * 16) * 7, 'rgba(255,84,62,.5)', null, 0, t * 0.7, 13, 0.76);
    p.star(0, -112, 106 + Math.sin(t * 20 + 1) * 6, 'rgba(255,208,84,.6)', null, 0, -t * 0.9, 11, 0.76);
  }
  p.box(-22, -26, 14, 24, 5, skin, INK, 2.8);
  p.box(8, -26, 14, 24, 5, skin, INK, 2.8);
  p.oval(-15, -1, 14, 6, SANDAL, INK, 2.8);
  p.oval(15, -1, 14, 6, furious ? skin : SANDAL, INK, 2.8);
  p.limb([-26, -96, -68, -82, -38, -56], 13, skin, 2.6);
  if (!furious) p.limb([26, -96, 68, -82, 38, -56], 13, skin, 2.6);
  drawDress(p);

  p.at(
    0,
    -150 + bob,
    () => {
      const eyes = { turn: 1, lookX: 1, iris: '#8a3f66', irisLight: '#ffc2d8', spin: t * 2, blink: t % 4.1 < 0.12 };
      drawHead(p, HEAD, t, { ...eyes, back, front, ...look });
      if (furious) drawVein(p, HEAD * 0.78, -HEAD * 0.5, 12);
    },
    furious ? 0.03 : Math.sin(t * 1.8) * 0.03,
  );
  if (furious) drawRaisedSandal(p, t, skin);
}

function drawDress(p: ChibiPen): void {
  p.path(
    (c) => {
      c.moveTo(-24, -108);
      c.quadraticCurveTo(-42, -70, -52, -22);
      c.quadraticCurveTo(-39, -11, -26, -19);
      c.quadraticCurveTo(-13, -9, 0, -18);
      c.quadraticCurveTo(13, -9, 26, -19);
      c.quadraticCurveTo(39, -11, 52, -22);
      c.quadraticCurveTo(42, -70, 24, -108);
      c.closePath();
    },
    DRESS,
    INK,
    3.2,
  );
  p.path((c) => {
    c.moveTo(-23, -104);
    c.quadraticCurveTo(-41, -68, -50, -23);
    c.quadraticCurveTo(-40, -14, -30, -19);
    c.quadraticCurveTo(-28, -64, -12, -104);
    c.closePath();
  }, 'rgba(150,30,90,.25)');
  p.flower(-24, -44, 4.6, WHITE);
  p.flower(9, -68, 4.6, WHITE);
  p.flower(29, -38, 4.6, WHITE);
  p.flower(0, -34, 4, '#ffe3ef');
  p.flower(-12, -82, 4, '#ffe3ef');
  p.oval(-29, -97, 14, 11, DRESS, INK, 2.8, 0.4);
  p.oval(29, -97, 14, 11, DRESS, INK, 2.8, -0.4);
  p.oval(0, -104, 17, 8, WHITE, INK, 2.4);
}

function drawVein(p: ChibiPen, x: number, y: number, size: number): void {
  for (let i = 1; i <= 4; i++) {
    const corner = [size * 0.25, size, size * 0.25, size * 0.25, size, size * 0.25] as const;
    p.at(x, y, () => p.curve(corner, '#e5304a', size * 0.34), (i * Math.PI) / 2);
  }
}

function drawRaisedSandal(p: ChibiPen, t: number, skin: string): void {
  p.limb([28, -96, 68, -94, 64, -132], 13, skin, 2.6);
  p.at(
    66,
    -140,
    () => {
      p.box(-12, -46, 24, 52, 12, SANDAL, INK, 3);
      p.line([-8, -14, 0, -31, 8, -14], YELLOW, 4.6);
    },
    0.35 + Math.sin(t * 17) * 0.3,
  );
  p.oval(65, -138, 9.5, 9, skin, INK, 2.8);
}
