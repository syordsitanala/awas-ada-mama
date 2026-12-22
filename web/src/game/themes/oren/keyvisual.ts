import { MOM_CATCHES } from '../../content/dialogue';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { clamp, mod, smooth } from '../../render/math';
import { scatter } from '../../render/scatter';
import type { Sprite } from '../../render/sprite';
import type { Screen } from '../../render/theme';
import type { Cast } from './characters/cat';
import { drawLoaf, drawLoafTail, drawSorry, drawStrut } from './characters/cameos';
import { drawMom } from './characters/mom';
import { SoftLayer } from './film';
import { SCREEN, TV_TOP } from './furniture';
import { drawLogo } from './logo';
import { FilmPen } from './pen';
import { drawBars } from './props';
import { FAR, HOME_TV, LAMP_X, type Sets } from './sets';
import { drawTvPicture, type Broadcast } from './tv';

const KID = { x: 664, y: 510, size: 1.38 } as const;
const SOFT_BOX = [440, 50, 400, 490] as const;
const BARS = 20;

export interface Posters {
  readonly sets: Sets;
  readonly logo: Sprite;
  /** Big enough for close-ups. */
  readonly cast: Cast;
  readonly broadcast: Broadcast;
  readonly soft: SoftLayer;
}

export function createSoftKid(): SoftLayer {
  return new SoftLayer(SOFT_BOX, 5);
}

/** `t` stands still for players who asked for less motion. */
export function drawKeyVisual(p: FilmPen, posters: Posters, screen: Screen, t: number): void {
  if (screen === 'title') drawTitle(p, posters, t);
  else if (screen === 'clear') drawClear(p, posters, t);
  else drawOver(p, posters, t);
  drawBars(p, BARS);
}

function drawSet(p: FilmPen, set: Sprite): void {
  p.ctx.drawImage(set, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

/** 0 when the kid is in focus, 1 when Mama is. Every now and then the camera remembers her. */
function focusOnMom(t: number): number {
  const time = mod(t, 9.5);
  return smooth(clamp((time - 5.4) / 0.45, 0, 1)) * (1 - smooth(clamp((time - 8.4) / 0.5, 0, 1)));
}

/** Slow motion, sunset, and a problem in the background. */
function drawTitle(p: FilmPen, { sets, logo, cast, soft }: Posters, t: number): void {
  const { ctx } = p;
  const focus = focusOnMom(t);
  drawSet(p, sets.street);
  // The sharp picture fades in first, then the soft one goes away behind it.
  for (const [mom, shown] of [
    [sets.blurredMom, (1 - focus) * 2],
    [sets.mom, focus * 2],
  ] as const) {
    if (shown <= 0) continue;
    ctx.globalAlpha = Math.min(1, shown);
    ctx.drawImage(mom, FAR.x, FAR.y, FAR.w, FAR.h);
  }
  ctx.globalAlpha = 1;
  const strut = (pen: FilmPen) => pen.at(KID.x, KID.y, () => drawStrut(pen, cast, t), 0, KID.size);
  if (focus < 1) {
    ctx.globalAlpha = 1 - focus;
    strut(p);
    ctx.globalAlpha = 1;
  }
  if (focus > 0) soft.draw(ctx, focus, (small) => strut(new FilmPen(small)));
  drawDust(p, 22, t);
  drawLogo(p, logo, cast, t);
  if (focus <= 0.5) return;
  ctx.globalAlpha = (focus - 0.5) * 2;
  p.subtitle(MOM_CATCHES[3], 760, 500, 20, 330);
  ctx.globalAlpha = 1;
}

/** Specks in the light. */
function drawDust(p: FilmPen, count: number, t: number): void {
  for (let i = 0; i < count; i++) {
    const [u, v] = scatter(i);
    const x = 440 + mod(u * 540 + t * (5 + (i % 4) * 3), 540);
    const y = 60 + mod(v * 440 - t * (4 + (i % 3) * 3), 440);
    const shine = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.7);
    p.oval(x, y, 1.6 + (i % 3) * 1.5, 1.6 + (i % 3) * 1.5, `rgba(255,232,180,${0.16 + shine * 0.4})`);
  }
}

/** Homework done. The warmest place in the house is taken. */
function drawClear(p: FilmPen, { sets, cast, broadcast }: Posters, t: number): void {
  const { x, y, size } = HOME_TV;
  drawSet(p, sets.home);
  const screen = [x + SCREEN.x * size, y + SCREEN.y * size] as const;
  p.at(screen[0], screen[1], () => drawTvPicture(p, broadcast, 'kucing', t, false), 0, size);
  p.at(
    832,
    y + TV_TOP * size + 4,
    () => {
      drawLoaf(p, cast, t);
      drawLoafTail(p, cast, t);
    },
    0,
    1.12,
  );
  p.at(132, 560, () => drawMom(p, cast, 'happy', t), 0, 1.32);
  drawDust(p, 16, t);
}

/** Caught for the third time, and of course it rains. */
function drawOver(p: FilmPen, { sets, cast }: Posters, t: number): void {
  drawSet(p, sets.alley);
  p.at(122, 556, () => drawMom(p, cast, 'furious', t), 0, 1.3);
  p.at(LAMP_X, 500, () => drawSorry(p, cast, t), 0, 1.08);
  p.path(
    (c) => {
      for (let i = 0; i < 70; i++) {
        const [u, delay] = scatter(i);
        const fall = mod(t * (1.1 + (i % 5) * 0.14) + delay, 1);
        const [x, y] = [mod(u * STAGE_WIDTH - fall * 44, STAGE_WIDTH), fall * 640 - 60];
        c.moveTo(x, y);
        c.lineTo(x - 3.4, y + 30);
      }
    },
    null,
    'rgba(206,232,236,.4)',
    1.5,
  );
}
