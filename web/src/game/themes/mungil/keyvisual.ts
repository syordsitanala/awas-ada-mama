import { KID_SAYS } from '../../content/dialogue';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { mod } from '../../render/math';
import type { Screen } from '../../render/theme';
import { drawKidArms, drawKidBody, type Kid } from './characters/kid';
import { kidMoodFor, type KidMood } from './characters/kidPoses';
import { drawMom, drawMomHead } from './characters/mom';
import { drawLogo } from './logo';
import { APRICOT, BUTTER, CREAM, LINE, MINT, PINK, ROSE, SKY } from './palette';
import type { SketchPen } from './pen';
import { scatter } from '../../render/scatter';
import { GROUND_TOP, MEADOW_TV, type Scenery } from './scenery';
import { drawTvPicture } from './tv';
import { drawCloud } from './tv/scene';
import { drawMoon } from './window';

const CALM = { hot: false, caught: false, alarmed: false };
const WATCHES = kidMoodFor({ ...CALM, channelId: 'kucing' });
const CHEERS: KidMood = {
  ...kidMoodFor({ ...CALM, channelId: 'kucing', hot: true }),
  right: undefined,
  says: undefined,
};
const SOBS: KidMood = {
  ...kidMoodFor({ ...CALM, channelId: 'kucing', caught: true }),
  look: { eyes: 'squeeze', mouth: 'none', brows: 'worried', crying: true },
  shiver: 1.4,
  says: KID_SAYS.sorry,
  saysAt: [2, -52],
};

const SKIES: Record<Screen, readonly [string, string, string]> = {
  title: ['#a9a4e4', '#f3bfd9', '#ffe6bd'],
  clear: ['#7f7ed0', '#b9a7e8', '#f6cfe2'],
  over: ['#7c819f', '#abb0c5', '#d6d3dc'],
};

/** `t` stands still for players who asked for less motion. */
export function drawKeyVisual(p: SketchPen, scenery: Scenery, screen: Screen, t: number): void {
  const sky = p.ctx.createLinearGradient(0, 0, 0, 400);
  SKIES[screen].forEach((color, i) => sky.addColorStop(i / 2, color));
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, sky);
  const ground = () => p.ctx.drawImage(scenery[screen], 0, GROUND_TOP, STAGE_WIDTH, STAGE_HEIGHT - GROUND_TOP);
  if (screen === 'title') drawTitle(p, ground, t);
  else if (screen === 'clear') drawClear(p, ground, t);
  else drawOver(p, ground, t);
}

function drawKid(p: SketchPen, x: number, y: number, scale: number, mood: KidMood, t: number): void {
  const kid: Kid = { mood, pose: mood.pose, pop: 0, zap: 0 };
  p.resize(x, y, scale, () => {
    drawKidBody(p, kid, t);
    drawKidArms(p, kid, t);
  });
}

function drawStars(p: SketchPen, count: number, t: number): void {
  for (let i = 0; i < count; i++) {
    const [u, v] = scatter(i);
    p.twinkle(u * STAGE_WIDTH, 14 + v * 230, 5 + (i % 3) * 2 + Math.sin(t * 2 + i * 1.9) * 2, '#fff8dc');
  }
}

/** Everybody can see her but the one who should. */
function drawTitle(p: SketchPen, ground: () => void, t: number): void {
  drawStars(p, 16, t);
  drawCloud(p, mod(560 + t * 5, 1100) - 60, 66, 20);
  drawCloud(p, mod(940 + t * 5, 1100) - 60, 168, 16);
  const rise = Math.sin(t * 0.9) * 4;
  const glow = p.ctx.createRadialGradient(704, 210, 90, 704, 210, 250);
  glow.addColorStop(0, 'rgba(255,244,205,.85)');
  glow.addColorStop(1, 'rgba(255,244,205,0)');
  p.rect(454, 0, 500, 460, glow);
  p.resize(704, 212 + rise, 2.35, () => drawMomHead(p, 'suspicious', t), 0.03);
  ground();
  for (const [x, y] of [
    [578, 316],
    [842, 312],
  ]) {
    p.round(x, y + rise * 0.6, 27, 21, CREAM, LINE, 3);
    for (const dx of [-8, 8]) p.sketch([x + dx, y + 4 + rise * 0.6, x + dx, y + 17 + rise * 0.6], LINE, 2.2);
  }
  p.resize(MEADOW_TV.x, MEADOW_TV.y, MEADOW_TV.scale, () => drawTvPicture(p, 'kucing', t, false));
  drawKid(p, 648, 492, 0.88, WATCHES, t);
  for (let i = 0; i < 9; i++) {
    const [x, y] = [470 + mod(i * 97, 470) + Math.sin(t * 0.7 + i) * 14, 420 + mod(i * 43, 96) + Math.cos(t + i) * 8];
    const shine = Math.max(0, Math.sin(t * 1.6 + i * 1.7));
    p.oval(x, y, 7, 7, `rgba(255,240,150,${0.35 * shine})`);
    p.oval(x, y, 2.6, 2.6, `rgba(255,250,215,${shine})`);
  }
  drawLogo(p, t);
}

const CONFETTI = [ROSE, BUTTER, MINT, SKY, PINK, APRICOT];

/** Homework done, moon asleep. */
function drawClear(p: SketchPen, ground: () => void, t: number): void {
  drawStars(p, 26, t);
  p.resize(806, 100 + Math.sin(t * 0.8) * 3, 1.1, () => drawMoon(p, 1, t), 0.1);
  ground();
  p.resize(136, 540, 1.5, () => drawMom(p, 'happy', t));
  drawKid(p, 812, 494, 1.45, CHEERS, t);
  for (let i = 0; i < 26; i++) {
    const [u, delay] = scatter(i);
    const fall = mod(t * 0.13 * (1 + (i % 4) * 0.2) + delay, 1);
    const x = u * STAGE_WIDTH + Math.sin(t + i) * 20;
    const color = CONFETTI[i % CONFETTI.length];
    if (i % 3) p.at(x, fall * 580 - 20, () => p.tile(-7, -4, 14, 8, 2, color, LINE, 1.6), t * 2 + i);
    else p.star(x, fall * 580 - 20, 9, color, LINE, 1.6, t + i);
  }
}

/** Caught for the third time, and of course it rains. */
function drawOver(p: SketchPen, ground: () => void, t: number): void {
  for (const [x, y, r] of [
    [90, 26, 40],
    [330, 14, 46],
    [560, 24, 38],
    [790, 12, 48],
    [950, 40, 34],
  ]) {
    p.puff(
      [
        [x - r, y + r * 0.3, r * 0.7],
        [x + r, y + r * 0.3, r * 0.74],
        [x, y, r],
      ],
      '#c3c6d6',
      '#7b80a0',
      2.2,
    );
  }
  ground();
  p.resize(114, 546, 1.45, () => drawMom(p, 'furious', t));
  drawKid(p, 818, 506, 1.5, SOBS, t);
  p.path(
    (c) => {
      for (let i = 0; i < 54; i++) {
        const [u, delay] = scatter(i);
        const fall = mod(t * (1 + (i % 5) * 0.12) + delay, 1);
        const [x, y] = [mod(u * STAGE_WIDTH - fall * 40, STAGE_WIDTH), fall * 620 - 50];
        c.moveTo(x, y);
        c.lineTo(x - 3, y + 24);
      }
    },
    null,
    'rgba(236,244,255,.72)',
    2,
  );
}
