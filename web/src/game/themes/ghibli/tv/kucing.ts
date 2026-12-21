import { TV_TEXT } from '../../../content/tv';
import { mod } from '../../../render/math';
import { onTwos } from '../../../render/pose';
import { drawKapten } from '../characters/kapten';
import { paintCloud } from '../nature';
import { AMBER, CREAM, LEAF, LINE, PAPER, RED } from '../palette';
import type { CelPen } from '../pen';
import { drawLayer, drawScrolling, SCREEN_HEIGHT, SCREEN_WIDTH, type Layer, type Show } from './show';

const FAR = 330;
const NEAR = 420;

const sky = (stops: readonly string[], streaks: readonly string[]): Layer => ({
  width: SCREEN_WIDTH,
  paint(b) {
    const fade = b.ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
    stops.forEach((color, i) => fade.addColorStop(i / (stops.length - 1), color));
    b.ctx.fillStyle = fade;
    b.ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    b.scumble([0, 0, SCREEN_WIDTH, SCREEN_HEIGHT], streaks, {
      count: 60,
      length: 70,
      width: 7,
      sway: 0.1,
      alpha: 0.28,
    });
  },
});

const DAY = { shade: '#7fa9c0', body: '#c3dbe0', light: '#eef3e8', rim: '#fffdf2' };
const DUSK = { shade: '#8a5a5e', body: '#c98a68', light: '#efbb7d', rim: '#ffe3a8' };

const clouds = (
  width: number,
  rows: readonly (readonly [number, number, number, number])[],
  tones: typeof DAY,
): Layer => ({
  width,
  paint(b) {
    for (const [x, y, w, h] of rows) paintCloud(b, x, y, w, h, tones);
    // A sea of cloud along the bottom hides the flat bases.
    for (let i = 0; i < 40; i++) {
      const y = b.between(134, 154);
      b.dab(
        b.between(16, width - 16),
        y,
        b.between(12, 24),
        b.between(5, 10),
        y > 144 ? tones.light : tones.body,
        0.85,
      );
    }
  },
});

const FAR_ROWS = [
  [70, 128, 110, 62],
  [210, 134, 130, 84],
] as const;
const NEAR_ROWS = [
  [90, 152, 120, 44],
  [310, 154, 150, 56],
] as const;

/** Kapten Kucing rides his giant kite. In Adegan Seru a giant school bag hunts him down. */
export const kucing: Show = {
  layers: [
    sky(['#3f86ad', '#7db7c4', '#cfe2cf'], ['#5a9cb8', '#8fc4c9', '#4a8fb2']),
    clouds(FAR, FAR_ROWS, DAY),
    clouds(NEAR, NEAR_ROWS, DAY),
    sky(['#5a3a5a', '#b8604a', '#f0a75a'], ['#7a4658', '#d07a4c', '#f7c074']),
    clouds(FAR, FAR_ROWS, DUSK),
    clouds(NEAR, NEAR_ROWS, DUSK),
  ],
  draw(p, layers, t, hot) {
    const [skyLayer, far, near] = hot ? layers.slice(3) : layers;
    const speed = hot ? 5 : 1;
    drawLayer(p, skyLayer);
    drawScrolling(p, far, FAR, t * 12 * speed);
    if (hot) drawBag(p, 38 + Math.sin(t * 3) * 7, 74 + Math.sin(t * 5) * 5, onTwos(t));
    const x = hot ? 146 + Math.sin(t * 2.3) * 8 : 104 + Math.sin(t * 0.9) * 12;
    const y = hot ? 84 + Math.sin(t * 4.1) * 9 : 88 + Math.sin(t * 1.5) * 7;
    p.at(x, y, () => drawKite(p, t, hot), Math.sin(t * (hot ? 4.1 : 1.5) + 0.8) * 0.1 - (hot ? 0.1 : 0));
    drawScrolling(p, near, NEAR, t * 34 * speed);
    if (hot) drawStorm(p, t);
  },
};

/** Kapten Kucing on his kite, with the middle of the kite at the origin. */
export function drawKite(p: CelPen, t: number, hot: boolean): void {
  const pose = onTwos(t);
  for (const [i, color] of [AMBER, '#5f8f8a', CREAM].entries()) {
    const wave = Math.sin(t * (hot ? 11 : 5) + i) * (hot ? 9 : 6);
    p.path(
      (c) => {
        c.moveTo(-44, 6 + i * 2);
        c.bezierCurveTo(-64, 4 + wave, -78, 18 - wave, -98 - i * 6, 10 + i * 8 + wave * 0.6);
      },
      null,
      color,
      3.4,
    );
  }
  p.cel(
    (c) => {
      c.moveTo(56, -4);
      c.quadraticCurveTo(14, -8, 0, -15);
      c.quadraticCurveTo(-20, -6, -50, 4);
      c.quadraticCurveTo(-18, 10, -2, 21);
      c.quadraticCurveTo(18, 8, 56, -4);
      c.closePath();
    },
    '#e4c88c',
    '#b98f58',
    (c) => {
      c.moveTo(-50, 4);
      c.lineTo(56, -4);
      c.lineTo(20, 40);
      c.lineTo(-40, 40);
      c.closePath();
    },
  );
  p.poly([0, -14, -9, 0, -2, 20, 11, -1], '#4f8583');
  p.line([-50, 4, 56, -4], LINE, 1.4);
  p.line([0, -15, -2, 21], LINE, 1.4);
  p.oval(26, -2, 3.6, 2.2, AMBER, LINE, 1);
  p.oval(-23, 3, 3.6, 2.2, AMBER, LINE, 1);
  p.at(0, 1, () => drawKapten(p, pose, { gust: hot ? 1 : 0.2, alarmed: hot }), 0, 0.95);
}

/** A school bag as big as a house. Its zip is a mouth full of teeth. */
function drawBag(p: CelPen, x: number, y: number, t: number): void {
  const bite = Math.abs(Math.sin(t * 6)) * 11;
  p.at(
    x,
    y,
    () => {
      for (const side of [-1, 1]) {
        const reach = Math.sin(t * 7 + side) * 6;
        p.curve([side * 40, 10, side * 62, -14 + reach, side * 50 + 16, -40 + reach], LINE, 11);
        p.curve([side * 40, 10, side * 62, -14 + reach, side * 50 + 16, -40 + reach], '#6b4a3e', 7.6);
      }
      p.path((c) => c.arc(0, -56, 13, Math.PI, 0), null, LINE, 8);
      p.path((c) => c.arc(0, -56, 13, Math.PI, 0), null, '#6b4a3e', 4.6);
      p.cel(
        (c) => c.roundRect(-46, -58, 92, 112, [34, 34, 20, 20]),
        '#7a4a5c',
        '#543349',
        (c) => {
          c.moveTo(-60, -70);
          c.lineTo(-20, -70);
          c.quadraticCurveTo(-36, 0, -22, 70);
          c.lineTo(-60, 70);
          c.closePath();
        },
        2.2,
      );
      for (const side of [-1, 1]) {
        p.path(
          (c) => {
            c.moveTo(side * 30, -36);
            c.quadraticCurveTo(side * 18, -22, side * 6, -20);
            c.quadraticCurveTo(side * 10, -8, side * 22, -11);
            c.quadraticCurveTo(side * 31, -16, side * 30, -36);
            c.closePath();
          },
          '#fbe7a8',
          LINE,
          1.8,
        );
        p.oval(side * 17 + 3, -17, 2.8, 4, '#35211c');
      }
      p.path(
        (c) => {
          c.moveTo(-36, 4);
          c.quadraticCurveTo(0, 12 - bite * 0.4, 36, 4);
          c.quadraticCurveTo(34, 22 + bite, 0, 26 + bite);
          c.quadraticCurveTo(-34, 22 + bite, -36, 4);
          c.closePath();
        },
        '#3a1c26',
        LINE,
        2,
      );
      for (let i = 0; i < 8; i++) {
        const tx = -30 + i * 8.6;
        const up = 5.4 + (1 - ((i - 3.5) / 3.5) ** 2) * (3 - bite * 0.2);
        p.poly([tx - 3, up, tx + 3, up, tx, up + 7], '#e8d8a8', LINE, 0.9);
        const low = 23 + bite - ((i - 3.5) / 3.5) ** 2 * (10 + bite * 0.5);
        p.poly([tx - 3, low, tx + 3, low, tx, low - 7], '#e8d8a8', LINE, 0.9);
      }
      p.box(-15, 34 + bite * 0.5, 30, 15, 4, '#93596a', LINE, 1.6);
      p.text(TV_TEXT.kucing.villain, 0, 46 + bite * 0.5, 12, PAPER);
    },
    0.08 + Math.sin(t * 6) * 0.05,
    0.94,
  );
}

function drawStorm(p: CelPen, t: number): void {
  for (let i = 0; i < 9; i++) {
    const y = 10 + ((i * 37) % 128);
    const x = SCREEN_WIDTH + 40 - mod(t * (330 + i * 24) + i * 71, 330);
    p.line([x, y, x + 34 + (i % 3) * 14, y - 1], 'rgba(255,240,205,.5)', 1.4);
  }
  for (let i = 0; i < 9; i++) {
    const x = SCREEN_WIDTH + 14 - mod(t * (150 + i * 13) + i * 53, 250);
    const y = 16 + ((i * 47) % 116) + Math.sin(t * 4 + i) * 9;
    p.at(
      x,
      y,
      () => p.cel((c) => c.ellipse(0, 0, 6, 2.7, 0, 0, Math.PI * 2), i % 3 ? LEAF : AMBER, undefined, undefined, 0.9),
      t * 5 + i,
    );
  }
  p.text(TV_TEXT.kucing.meow, 136, 141 + Math.sin(t * 20) * 1.2, 20, PAPER, {
    face: 'display',
    stroke: RED,
    strokeWidth: 5,
    maxWidth: 150,
  });
}
