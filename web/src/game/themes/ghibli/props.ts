import { TAU } from '../../render/math';
import { paintGlow } from './brush';
import type { Wind } from './motion';
import { LINE } from './palette';
import type { CelPen } from './pen';
import { WINDOW } from './window';

const LAMP_X = 596;

/** A bulb under an enamel shade. The light it throws on the walls is part of the room painting. */
export function drawLamp(p: CelPen, t: number, wind: Wind): void {
  const swing = Math.sin(t * 1.5) * (0.012 + wind.value * 0.05) + wind.value * 0.05;
  p.at(
    LAMP_X,
    0,
    () => {
      p.line([0, 0, 0, 84], '#2a1b1d', 2);
      p.path(
        (c) => {
          c.moveTo(-6, 82);
          c.quadraticCurveTo(-10, 96, -30, 106);
          c.lineTo(30, 106);
          c.quadraticCurveTo(10, 96, 6, 82);
          c.closePath();
        },
        '#2c5a55',
        LINE,
        1.6,
      );
      p.curve([5, 86, 10, 97, 26, 104], '#5f938a', 2.4);
      p.oval(0, 106, 30, 5.5, '#f7e3b4', LINE, 1.4);
      p.oval(0, 110, 7.5, 8.5, '#fff6dc');
      paintGlow(p.ctx, 0, 110, 92 + Math.sin(t * 11) * 1.4, '#ffcf7e', 0.62);
    },
    swing,
  );
}

/** Two cotton curtains on a rod. The lower they hang, the more the wind moves them. */
export function drawCurtain(p: CelPen, t: number, wind: Wind): void {
  const { x, y, w, h } = WINDOW;
  const top = y - 7;
  const length = h + 14;
  const panel = (left: number, width: number, phase: number) => {
    const edge = (across: number, down: number) => {
      const gather = 1 - 0.3 * Math.sin(Math.PI * Math.min(1, down * 1.15)) * (1 - 0.2 * across);
      const sway =
        (wind.push(t, phase + across * 1.3 - down * 1.6) * 34 + Math.sin(t * 0.9 + phase) * 1.6) * down * down;
      return left + width * across * gather - sway;
    };
    const lift = wind.value * 16;
    const hem = (across: number) => top + length - lift * (0.6 + 0.4 * across) + Math.sin(across * 9 + phase) * 1.6;
    const strip = (from: number, to: number) => (c: CanvasRenderingContext2D) => {
      c.moveTo(edge(from, 0), top);
      c.bezierCurveTo(
        edge(from, 0.33),
        top + length * 0.33,
        edge(from, 0.7),
        top + length * 0.68,
        edge(from, 1),
        hem(from),
      );
      c.quadraticCurveTo(edge((from + to) / 2, 1), hem((from + to) / 2) + 4, edge(to, 1), hem(to));
      c.bezierCurveTo(edge(to, 0.7), top + length * 0.68, edge(to, 0.33), top + length * 0.33, edge(to, 0), top);
      c.closePath();
    };
    p.path(strip(0, 1), '#a9ac98');
    p.path(strip(0.18, 0.3), '#7c8f92');
    p.path(strip(0.56, 0.66), '#7c8f92');
    p.path(strip(0.86, 1), '#87979a');
    p.path(strip(0.36, 0.5), '#cfcbb0');
    p.path(strip(0, 1), null, LINE, 1.4);
    for (let i = 0; i < 9; i++) {
      const across = 0.12 + ((i * 0.37) % 0.76);
      const down = 0.08 + i * 0.1;
      p.oval(edge(across, down), top + length * down, 1.7, 1.7, '#8d6f5c');
    }
  };
  panel(x - 13, 44, 0);
  panel(x + w - 30, 44, 2.1);
  p.box(x - 24, y - 12, w + 48, 6, 3, '#8a6a45', LINE, 1.2);
  p.oval(x - 25, y - 9, 5, 5, '#b38a4c', LINE, 1.2);
  p.oval(x + w + 25, y - 9, 5, 5, '#b38a4c', LINE, 1.2);
}

const BUCKET = { x: 290, y: 450 } as const;
const DRIP_SECONDS = 2.6;

/** The roof leaks into a zinc bucket. */
export function drawBucket(p: CelPen, t: number): void {
  const at = (t % DRIP_SECONDS) / DRIP_SECONDS;
  const { x, y } = BUCKET;
  p.oval(x, y + 1, 24, 5, 'rgba(18,10,18,.5)');
  p.cel(
    (c) => {
      c.moveTo(x - 21, y - 32);
      c.lineTo(x - 15, y);
      c.quadraticCurveTo(x, y + 6, x + 15, y);
      c.lineTo(x + 21, y - 32);
      c.closePath();
    },
    '#7f8b90',
    '#566470',
    (c) => c.rect(x - 24, y - 34, 22, 44),
    1.6,
  );
  p.curve([x - 18, y - 19, x, y - 12, x + 18, y - 19], '#a5b0ae', 1.6);
  p.oval(x, y - 32, 21, 5.6, '#3a4654', LINE, 1.6);
  p.oval(x, y - 30.6, 18, 3.6, '#54707e');
  const splash = at - 0.42;
  if (splash > 0 && splash < 0.3) {
    const wide = splash / 0.3;
    p.oval(x, y - 30.6, 3 + 13 * wide, (3 + 13 * wide) * 0.2, null, `rgba(214,232,230,${0.8 * (1 - wide)})`, 1.2);
    for (const side of [-1, 1]) {
      p.oval(x + side * wide * 9, y - 34 - Math.sin(Math.PI * wide) * 9, 1.3, 1.3, `rgba(214,232,230,${1 - wide})`);
    }
  }
  // The drop swells on the ceiling, then falls faster and faster.
  if (at < 0.24) p.oval(x, 21 + at * 6, 1.6 * (at / 0.24), 2.6 * (at / 0.24), '#bcd6da');
  else if (at < 0.42) {
    const fall = ((at - 0.24) / 0.18) ** 2;
    p.path((c) => c.ellipse(x, 24 + fall * (y - 56), 1.5, 4.6, 0, 0, TAU), 'rgba(196,220,224,.85)');
  }
}

/** A village cat, asleep near the warm TV. Now and then an ear twitches. */
export function drawCat(p: CelPen, t: number): void {
  const breath = Math.sin(t * 1.7);
  const twitch = t % 7.3 < 0.25 ? Math.sin(t * 40) * 0.18 : 0;
  const fur = '#d8c5a2';
  const shade = '#ab8f6f';
  const patch = '#5d4638';
  p.at(642, 462, () => {
    p.oval(0, 2, 44, 6, 'rgba(18,10,18,.45)');
    const body = (c: CanvasRenderingContext2D) => {
      c.moveTo(-38, 0);
      c.bezierCurveTo(-44, -26 - breath, -14, -35 - breath * 1.6, 10, -30 - breath * 1.4);
      c.bezierCurveTo(36, -26 - breath, 46, -10, 38, 0);
      c.quadraticCurveTo(0, 6, -38, 0);
      c.closePath();
    };
    p.cel(body, fur, shade, (c) => c.ellipse(-4, 10, 46, 20, 0, 0, TAU), 1.7);
    p.ctx.save();
    p.ctx.beginPath();
    body(p.ctx);
    p.ctx.clip();
    p.oval(16, -28, 20, 13, patch, null, 0, 0.5);
    p.oval(-14, -34, 9, 7, '#b98a52');
    p.ctx.restore();
    p.path(body, null, LINE, 1.7);
    const tail = Math.sin(t * 0.8) * 1.5;
    p.curve([36, -4, 30, 8, 2, 2 + tail], LINE, 9.4);
    p.curve([36, -4, 30, 8, 2, 2 + tail], patch, 6);
    // Head on its paws.
    p.at(-26, -10 + breath * 0.5, () => {
      p.at(-9, -11, () => p.cel((c) => tri(c, -6, 5, -4, -9, 7, 0), fur, undefined, undefined, 1.6), twitch);
      p.at(9, -11, () => p.cel((c) => tri(c, -7, 0, 4, -9, 6, 5), patch, undefined, undefined, 1.6), -twitch * 0.4);
      p.cel(
        (c) => c.ellipse(0, 0, 17, 13, 0, 0, TAU),
        fur,
        shade,
        (c) => c.ellipse(0, 12, 20, 10, 0, 0, TAU),
        1.7,
      );
      p.curve([-10, -1, -6.5, 2.4, -3, -1], LINE, 1.5);
      p.curve([3, -1, 6.5, 2.4, 10, -1], LINE, 1.5);
      p.poly([-1.6, 3, 1.6, 3, 0, 5], '#c07f6c');
      p.curve([-3, 7, -1.4, 8, 0, 5.4], LINE, 1);
      p.curve([3, 7, 1.4, 8, 0, 5.4], LINE, 1);
    });
  });
}

function tri(c: CanvasRenderingContext2D, ...[x0, y0, x1, y1, x2, y2]: number[]): void {
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.lineTo(x2, y2);
  c.closePath();
}
