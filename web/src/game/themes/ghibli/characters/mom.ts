import { TAU } from '../../../render/math';
import { paintGlow, type Shape } from '../brush';
import type { Wind } from '../motion';
import { AMBER, LINE } from '../palette';
import type { CelPen } from '../pen';
import { CALM, drawFace, type Expression } from './face';
import { drawBunBack, drawCombedFront, MOM_HAIR } from './hair';
import { drawArm, type Point } from './limbs';

export type MomMood = 'suspicious' | 'happy' | 'watching' | 'scared' | 'furious';

export type MomPose = Expression & {
  lean: number;
  tilt: number;
  shrug: number;
  bristle: number;
  shiver: number;
  /** How much larger she looks when she is furious. */
  loom: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  swing: number;
};

const REST: MomPose = {
  ...CALM,
  turn: 0.7,
  lookX: 1,
  lean: 0,
  tilt: 0,
  shrug: 0,
  bristle: 0,
  shiver: 0,
  loom: 0,
  leftX: -30,
  leftY: -122,
  rightX: 26,
  rightY: -122,
  swing: 0,
};

const pose = (changes: Partial<MomPose>): MomPose => ({ ...REST, ...changes });

export const MOM_POSES: Record<MomMood, MomPose> = {
  suspicious: pose({
    ...{ lean: 7, tilt: 0.1, lid: 0.56, pupil: 0.86, brow: -0.15, frown: 0.75, smile: -0.7, wide: 0.8, blush: 0.1 },
    ...{ leftX: -29, leftY: -118, rightX: 13, rightY: -182 },
  }),
  happy: pose({
    ...{ lean: 3, tilt: -0.07, lid: 0, brow: 0.6, smile: 1, open: 0.42, wide: 1.1, blush: 0.9 },
    ...{ leftX: -5, leftY: -152, rightX: 12, rightY: -153 },
  }),
  watching: pose({
    ...{
      lean: 14,
      tilt: 0.05,
      turn: 0.85,
      lid: 1.18,
      pupil: 1.2,
      brow: 0.9,
      open: 0.36,
      wide: 0.7,
      smile: 0.2,
      blush: 0.8,
    },
    ...{ leftX: -4, leftY: -140, rightX: 31, rightY: -200 },
  }),
  scared: pose({
    ...{
      lean: -7,
      tilt: -0.08,
      turn: 0.5,
      lid: 1.3,
      pupil: 0.44,
      brow: 1,
      frown: -1,
      open: 0.5,
      wide: 0.9,
      smile: -0.8,
    },
    ...{ shrug: 1, bristle: 0.3, shiver: 1.1, blush: 0, leftX: -14, leftY: -188, rightX: 17, rightY: -188 },
  }),
  furious: pose({
    ...{
      lean: 16,
      tilt: 0.05,
      turn: 0.75,
      lid: 1.12,
      pupil: 0.46,
      brow: -0.6,
      frown: 1,
      open: 1,
      wide: 1.7,
      smile: -0.4,
    },
    ...{ shrug: 0.7, bristle: 1, shiver: 1, loom: 1, blush: 1 },
    ...{ leftX: -34, leftY: -116, rightX: 58, rightY: -246 },
  }),
};

/** Mama has her own taste in television. */
export function momMoodFor(channelId: string): MomMood {
  if (channelId === 'rumus') return 'happy';
  if (channelId === 'menantu' || channelId === 'gosip') return 'watching';
  return channelId === 'pocong' ? 'scared' : 'suspicious';
}

const R = 25;
const BLOUSE = '#7fa39b';
const BLOUSE_SHADE = '#577a7c';
const APRON = '#ead8ae';
const APRON_SHADE = '#bfa27e';
const BATIK = '#7d5538';
const BATIK_SHADE = '#573a2e';

/** The origin is between her feet. `t` is the time for the pose, `now` the time for the wind. */
export function drawMom(p: CelPen, m: MomPose, t: number, now: number, wind: Wind): void {
  const furious = m.loom > 0.4;
  const breath = Math.sin(t * 2) * 0.9;
  const shake = (Math.round(t * 12) % 2 ? 1 : -1) * m.shiver;
  const top = -181 - breath - m.shrug * 5;
  const flutter = wind.push(now, 1) * 14 + m.swing * 22 + m.loom * (6 + Math.sin(t * 9) * 4);
  p.at(
    shake,
    0,
    () => {
      if (furious) paintGlow(p.ctx, 10, -170, 190, '#e2542c', 0.55 * Math.min(1, m.loom));
      drawFeet(p, furious);
      drawSkirt(p);
      drawTorso(p, m, top);
      const arm = {
        width: 10.5,
        upper: 40,
        lower: 38,
        sleeve: { color: BLOUSE, shade: BLOUSE_SHADE, width: 19, length: 0.95 },
      };
      const left: Point = [m.leftX, m.leftY];
      const right: Point = [m.rightX, m.rightY];
      drawApron(p, m, top, flutter);
      drawArm(p, [m.lean - 25, top + 12], left, { ...arm, side: -1 });
      if (!furious) drawArm(p, [m.lean + 25, top + 12], right, { ...arm, side: 1 });
      p.at(
        m.lean * 1.3,
        top - 35 + m.shrug * 4 - breath * 0.4,
        () => {
          const move = { sway: -wind.push(now, 0.4) * 0.3 + m.swing, bristle: m.bristle, turn: m.turn };
          drawBunBack(p, R, MOM_HAIR, move, 0.95);
          drawFace(
            p,
            {
              r: R,
              cheeks: 0.55,
              lashes: true,
              brows: MOM_HAIR.color,
              line: 0.95,
              skin: furious ? '#eea988' : undefined,
            },
            m,
            t,
          );
          drawCombedFront(p, R, MOM_HAIR, move, 0.95);
          for (const side of [-1, 1]) p.oval(side * R * 0.98, R * 0.46, 1.8, 2.4, AMBER, LINE, 0.8);
        },
        m.tilt,
      );
      if (furious) {
        p.at(right[0], right[1], () => drawSandal(p), 0.5 + Math.sin(t * 13) * 0.22);
        drawArm(p, [m.lean + 25, top + 12], right, { ...arm, side: 1 });
      }
    },
    0,
    1 + m.loom * 0.2,
  );
}

function drawFeet(p: CelPen, furious: boolean): void {
  for (const side of [-1, 1]) {
    p.cel(
      (c) => c.ellipse(side * 11 + 2, -5, 9, 5.4, 0, 0, TAU),
      '#e8b98f',
      '#c08862',
      (c) => c.rect(-30, -6, 60, 10),
      1.6,
    );
    if (furious && side > 0) continue;
    p.box(side * 11 - 8, -3.4, 21, 5, 2.4, '#4f7f8d', LINE, 1.4);
    p.curve([side * 11 - 2, -4, side * 11 + 3, -13, side * 11 + 8, -4], '#6fa0a8', 2.8);
  }
}

/** Batik in the slanted pattern of old court cloth. */
function drawSkirt(p: CelPen): void {
  const { ctx } = p;
  const skirt: Shape = (c) => {
    c.moveTo(-22, -128);
    c.bezierCurveTo(-36, -96, -32, -50, -25, -12);
    c.quadraticCurveTo(0, -4, 27, -12);
    c.bezierCurveTo(33, -50, 36, -96, 22, -128);
    c.closePath();
  };
  p.cel(
    skirt,
    BATIK,
    BATIK_SHADE,
    (c) => {
      c.moveTo(-50, -130);
      c.lineTo(-10, -130);
      c.quadraticCurveTo(-18, -60, -8, 0);
      c.lineTo(-50, 0);
      c.closePath();
    },
    0,
  );
  ctx.save();
  ctx.beginPath();
  skirt(ctx);
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    const y = -132 + i * 17;
    p.line([-40, y + 26, 40, y - 14], '#c69a5b', 2);
    p.line([-40, y + 32, 40, y - 8], '#3d2a29', 1.4);
    for (let k = 0; k < 4; k++) p.oval(-26 + k * 18, y + 25 - k * 9, 2.4, 1.5, '#d9b877', null, 0, -0.5);
  }
  ctx.restore();
  p.path(skirt, null, LINE, 1.8);
  p.curve([10, -112, 20, -60, 14, -10], LINE, 1.2);
}

function drawTorso(p: CelPen, m: MomPose, top: number): void {
  const x = m.lean;
  p.cel(
    (c) => c.rect(x - 7, top - 16, 14, 22),
    '#e2b18a',
    '#bb8360',
    (c) => c.rect(x - 7, top - 16, 14, 13),
    1.6,
  );
  p.cel(
    (c) => {
      c.moveTo(x - 10, top - 3);
      c.bezierCurveTo(x - 22, top, x - 32, top + 2, x - 33, top + 18);
      c.quadraticCurveTo(x * 0.6 - 24, top + 40, -20, -126);
      c.quadraticCurveTo(-28, -112, -27, -100);
      c.lineTo(28, -100);
      c.quadraticCurveTo(28, -112, 20, -126);
      c.quadraticCurveTo(x * 0.6 + 24, top + 40, x + 33, top + 18);
      c.bezierCurveTo(x + 32, top + 2, x + 22, top, x + 10, top - 3);
      c.lineTo(x, top + 13);
      c.closePath();
    },
    BLOUSE,
    BLOUSE_SHADE,
    (c) => {
      c.moveTo(-60, top - 10);
      c.lineTo(x - 13, top - 10);
      c.quadraticCurveTo(-20, -140, -10, -90);
      c.lineTo(-60, -90);
      c.closePath();
    },
  );
  for (const [dx, dy] of [
    [21, 12],
    [26, 26],
    [-22, 14],
    [17, 38],
  ]) {
    p.oval(x * 0.8 + dx, top + dy, 1.7, 1.7, '#dfe3c4');
  }
}

/** Her apron hem catches every draught. */
function drawApron(p: CelPen, m: MomPose, top: number, flutter: number): void {
  const x = m.lean;
  p.line([x - 12, top + 16, x - 9, top - 3], APRON_SHADE, 3);
  p.line([x + 12, top + 16, x + 9, top - 3], APRON, 3);
  p.curve([-22, -126, -34 - flutter * 0.7, -120, -38 - flutter, -106 + flutter * 0.2], LINE, 5);
  p.curve([-22, -126, -34 - flutter * 0.7, -120, -38 - flutter, -106 + flutter * 0.2], APRON_SHADE, 2.6);
  p.cel(
    (c) => {
      c.moveTo(x - 14, top + 14);
      c.lineTo(x + 14, top + 14);
      c.quadraticCurveTo(x * 0.6 + 14, -140, 21, -127);
      c.quadraticCurveTo(30 - flutter * 0.4, -88, 24 - flutter, -52);
      c.quadraticCurveTo(-flutter * 0.8, -44 - flutter * 0.4, -22 - flutter, -52);
      c.quadraticCurveTo(-30 - flutter * 0.3, -88, -21, -127);
      c.quadraticCurveTo(x * 0.6 - 14, -140, x - 14, top + 14);
      c.closePath();
    },
    APRON,
    APRON_SHADE,
    (c) => {
      c.moveTo(-70, top);
      c.lineTo(x - 7, top);
      c.quadraticCurveTo(-10, -110, -8 - flutter, -40);
      c.lineTo(-70, -40);
      c.closePath();
    },
  );
  p.line([-20, -127, 20, -127], '#a8844f', 3.4);
  p.curve([-6 - flutter * 0.2, -104, 6 - flutter * 0.2, -99, 18 - flutter * 0.2, -104], LINE, 1.2);
  p.path(
    (c) => {
      c.moveTo(-6 - flutter * 0.2, -104);
      c.lineTo(-4 - flutter * 0.4, -84);
      c.quadraticCurveTo(7 - flutter * 0.4, -80, 16 - flutter * 0.4, -84);
      c.lineTo(18 - flutter * 0.2, -104);
    },
    null,
    LINE,
    1.2,
  );
}

function drawSandal(p: CelPen): void {
  p.cel(
    (c) => c.roundRect(-9, -42, 18, 50, 9),
    '#4f7f8d',
    '#386071',
    (c) => c.rect(-10, -44, 7, 56),
    1.8,
  );
  p.line([-6, -12, 0, -28, 6, -12], AMBER, 3.6);
}
