import { KID_SAYS } from '../../content/dialogue';
import { LOGO_LINES } from '../../content/ui';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { TAU } from '../../render/math';
import type { Screen } from '../../render/theme';
import { drawKidArms, drawKidBody, type KidPose } from './characters/kid';
import { drawMom, type MomMood } from './characters/mom';
import { BLUE, INK, PINK, WHITE, YELLOW } from './palette';
import type { ChibiPen } from './pen';

interface Visual {
  readonly background: string;
  readonly rays: string;
  readonly dots: string;
  readonly mom: MomMood;
  readonly kid: KidPose;
}

const VISUALS: Record<Screen, Visual> = {
  title: {
    background: '#86d6cb',
    rays: '#a5e5da',
    dots: 'rgba(40,130,130,.3)',
    mom: 'furious',
    kid: {
      eye: 'star',
      mouth: 'smile',
      mouthSize: 0.24,
      blush: 0.65,
      hop: 4,
      arms: 'hero',
      effect: 'love',
      lookX: -0.6,
    },
  },
  clear: {
    background: '#ffe28f',
    rays: '#ffd15e',
    dots: 'rgba(255,140,80,.35)',
    mom: 'happy',
    kid: { eye: 'happy', mouth: 'smile', mouthSize: 0.24, blush: 0.75, hop: 9, arms: 'hero', effect: 'spark' },
  },
  over: {
    background: '#6b3a72',
    rays: '#7d4783',
    dots: 'rgba(40,20,50,.4)',
    mom: 'furious',
    kid: {
      eye: 'cry',
      tears: true,
      mouth: 'scream',
      mouthSize: 0.23,
      brow: 'up',
      arms: 'face',
      shiver: 1.2,
      lookX: -0.8,
      say: KID_SAYS.sorry,
      sayAt: [-4, -208],
    },
  },
};

const ORANGE = '#ffb43a';
const GREEN = '#5fc98a';

/** Poster scene behind the menu and the results. Mama on the left, the kid on the right. */
export function drawKeyVisual(p: ChibiPen, screen: Screen, t: number, calm: boolean): void {
  const { background, rays, dots, mom, kid } = VISUALS[screen];
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, background);
  for (let i = 1; i <= 16; i++) {
    const angle = (calm ? 0 : t * 0.07) + (i * TAU) / 16;
    p.at(STAGE_WIDTH / 2, 250, () => p.poly([0, 0, 720, -72, 720, 72], rays), angle);
  }
  for (let row = 0; row < 7; row++) {
    const size = 2 + (6 - row) * 1.25;
    for (let i = 0; i < 41; i++) p.oval(i * 24 + (row % 2) * 12, STAGE_HEIGHT - row * 20, size, size, dots);
  }
  p.at(122, 566, () => drawMom(p, t, mom), 0, 1.75);
  p.at(
    812,
    530,
    () => {
      drawKidBody(p, t, kid);
      drawKidArms(p, t, kid);
    },
    0,
    1.62,
  );
  if (screen === 'title') drawLogo(p, t, calm);
}

export function drawLogo(p: ChibiPen, t: number, calm: boolean): void {
  const [first, second] = LOGO_LINES.map((line) => line.toUpperCase());
  const wobble = calm ? 0 : 3.5;
  drawLogoLine(p, first, 92, [PINK, ORANGE, YELLOW, GREEN, BLUE], 330, (i) => Math.sin(t * 2.4 + i * 0.7) * wobble);
  const colors = [BLUE, '#a78bf0', PINK, ORANGE, YELLOW, GREEN];
  drawLogoLine(p, second, 182, colors, 480, (i) => Math.sin(t * 2.4 + i * 0.7 + 2) * wobble);
}

/** Each letter floats and tilts on its own. Long names shrink to fit `maxWidth`. */
function drawLogoLine(
  p: ChibiPen,
  text: string,
  y: number,
  colors: readonly string[],
  maxWidth: number,
  float: (i: number) => number,
  size = 80,
): void {
  const { ctx } = p;
  const gap = size * 0.03;
  const widths = [...text].map((letter) => p.textWidth(letter, size, 'display'));
  const total = widths.reduce((sum, width) => sum + width + gap, 0);
  if (total > maxWidth * 1.02) {
    drawLogoLine(p, text, y, colors, maxWidth, float, (size * maxWidth) / total);
    return;
  }

  const eachLetter = (draw: (letter: string, i: number) => void) => {
    let x = STAGE_WIDTH / 2 - (total - gap) / 2;
    [...text].forEach((letter, i) => {
      p.at(x + widths[i] / 2, y + float(i), () => draw(letter, i), i % 2 ? 0.05 : -0.05);
      x += widths[i] + gap;
    });
  };
  p.setFont(size, 'display');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = size * 0.32;
  eachLetter((letter) => ctx.strokeText(letter, 0, size * 0.05));
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = size * 0.17;
  eachLetter((letter) => ctx.strokeText(letter, 0, 0));
  eachLetter((letter, i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillText(letter, 0, 0);
  });
}
