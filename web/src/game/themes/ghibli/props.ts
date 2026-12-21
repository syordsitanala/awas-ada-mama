import { TAU } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { Brush, mix, paintGlow } from './brush';
import type { Wind } from './motion';
import { AMBER, CREAM, LINE, PAPER, TEAL } from './palette';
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

const TABLE = { x: 350, y: 372, w: 240, h: 96 } as const;

/** Low table with the homework, a glass of tea and fried bananas. It stands between the kid's body and arms. */
export function paintTable(scale: number): Sprite {
  return paintSprite(TABLE.w, TABLE.h, scale, (ctx) => {
    ctx.translate(-TABLE.x, -TABLE.y);
    const b = new Brush(ctx, 31);
    b.dab(470, 464, 112, 7, '#140b14', 0.55);
    for (const x of [376, 552]) {
      b.area((c) => c.rect(x, 428, 13, 36), '#5a3a28', [x, 428, 13, 36], ['#472d20', '#73503a'], {
        count: 8,
        length: 26,
        width: 3,
        angle: 1.57,
        sway: 0.05,
        alpha: 0.6,
      });
    }
    const top = (c: CanvasRenderingContext2D) => {
      c.moveTo(392, 393);
      c.lineTo(548, 393);
      c.lineTo(580, 420);
      c.lineTo(360, 420);
      c.closePath();
    };
    b.area(top, '#a26d42', [360, 393, 220, 28], ['#8a5b38', '#b88152', '#c79060'], {
      count: 44,
      length: 80,
      width: 3.4,
      sway: 0.05,
      alpha: 0.5,
    });
    b.area((c) => c.rect(357, 419, 226, 12), '#6f4930', [357, 419, 226, 12], ['#5a3a28', '#87603f'], {
      count: 22,
      length: 70,
      width: 3,
      sway: 0.03,
      alpha: 0.5,
    });
    ctx.fillStyle = 'rgba(255,224,164,.45)';
    ctx.fillRect(358, 418.6, 224, 1.6);
  });
}

export function drawTable(p: CelPen, sprite: Sprite, t: number, wind: Wind): void {
  p.ctx.drawImage(sprite, TABLE.x, TABLE.y, TABLE.w, TABLE.h);
  // Exercise book.
  p.poly([404, 399, 449, 399, 446, 415, 394, 415], PAPER, LINE, 1.3);
  p.poly([449, 399, 493, 399, 500, 415, 446, 415], '#efe2c4', LINE, 1.3);
  for (let i = 0; i < 3; i++) {
    p.line([409 - i * 3, 403.5 + i * 3.6, 440 - i, 403.5 + i * 3.6], '#8fa6b4', 1);
    p.line([456, 403.5 + i * 3.6, 474 + i * 3, 403.5 + i * 3.6], '#8fa6b4', 1);
  }
  p.text('PR', 485, 411, 10, '#a8322d');
  // Fried bananas on an enamel plate.
  p.oval(379, 411, 16, 5.6, '#dfe5dc', LINE, 1.3);
  p.oval(379, 410, 12, 3.6, '#b9c6c2');
  for (const [x, y, turn] of [
    [373, 407, -0.3],
    [384, 407.5, 0.35],
    [378, 402.5, 0.05],
  ]) {
    p.at(
      x,
      y,
      () => {
        p.cel(
          (c) => c.ellipse(0, 0, 9, 4.2, 0, 0, TAU),
          '#d9973f',
          '#a9652c',
          (c) => c.ellipse(-1, 3.6, 9, 3.4, 0, 0, TAU),
          1.3,
        );
        p.line([-3, -1.6, 3, -2], '#f3c473', 1.3);
      },
      turn,
    );
  }
  // Tea in a glass.
  p.path(
    (c) => {
      c.moveTo(526, 386);
      c.lineTo(529, 411);
      c.quadraticCurveTo(536, 414, 543, 411);
      c.lineTo(546, 386);
      c.closePath();
    },
    'rgba(222,232,222,.5)',
    LINE,
    1.4,
  );
  p.path((c) => {
    c.moveTo(527.4, 393);
    c.lineTo(529.6, 410);
    c.quadraticCurveTo(536, 412.6, 542.4, 410);
    c.lineTo(544.6, 393);
    c.closePath();
  }, '#b0662c');
  p.oval(536, 393, 8.4, 2, '#d08a42');
  p.line([530.4, 390, 532, 407], 'rgba(255,255,255,.7)', 1.6);
  drawSteam(p, 536, 384, t, wind);
}

function drawSteam(p: CelPen, x: number, y: number, t: number, wind: Wind): void {
  const { ctx } = p;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const life = (t * 0.32 + i / 3) % 1;
    const height = 14 + life * 40;
    const drift = -wind.push(t, i) * 40 * life;
    const curl = Math.sin(t * 1.6 + i * 2.2) * 6;
    ctx.strokeStyle = `rgba(255,244,222,${0.34 * Math.sin(Math.PI * life)})`;
    ctx.lineWidth = 3 + life * 5;
    ctx.beginPath();
    ctx.moveTo(x + (i - 1) * 3, y - life * 16);
    ctx.bezierCurveTo(
      x + curl,
      y - height * 0.45,
      x - curl + drift * 0.5,
      y - height * 0.75,
      x + curl * 0.6 + drift,
      y - height,
    );
    ctx.stroke();
  }
}

/** A door made of the same boards as the house, with a warning from the kid. */
export function paintDoorLeaf(ctx: CanvasRenderingContext2D, w: number, h: number, p: CelPen): void {
  const b = new Brush(ctx, 19);
  const boards = 5;
  for (let i = 0; i < boards; i++) {
    const x = (i * w) / boards;
    const color = mix('#6d4932', '#83593d', b.rng());
    b.area(
      (c) => c.rect(x, 0, w / boards, h),
      color,
      [x, 0, w / boards, h],
      [mix(color, '#2a1a20', 0.3), mix(color, '#d9a066', 0.25)],
      {
        count: 34,
        length: 110,
        width: 4,
        angle: 1.57,
        sway: 0.04,
        alpha: 0.45,
      },
    );
    p.rect(x + w / boards - 1.6, 0, 1.6, h, '#2c1b1c');
    p.rect(x + 0.6, 0, 1, h, 'rgba(255,214,150,.22)');
  }
  for (const y of [30, h - 66]) {
    b.area((c) => c.rect(8, y, w - 16, 21), '#8a5f40', [8, y, w - 16, 21], ['#73503a', '#a0744c'], {
      count: 20,
      length: 80,
      width: 4,
      sway: 0.03,
      alpha: 0.5,
    });
    p.rect(8, y + 20, w - 16, 3, 'rgba(28,16,20,.55)');
    p.rect(8, y, w - 16, 1.4, 'rgba(255,224,164,.4)');
    for (const x of [18, w - 18]) p.oval(x, y + 10, 2.4, 2.4, '#33232a');
  }
  p.oval(w - 20, 152, 8, 8, null, '#2e2430', 3.4);
  p.oval(w - 20, 144, 4, 4, '#4a3c42');
  // Drawn on a page from the exercise book.
  p.at(
    w * 0.45,
    100,
    () => {
      p.rect(-31, -21, 64, 46, 'rgba(24,14,22,.4)');
      p.rect(-33, -24, 64, 46, PAPER);
      for (let i = 0; i < 5; i++) p.rect(-33, -15 + i * 8, 64, 0.8, 'rgba(120,150,170,.45)');
      p.text('Ssst!', -1, 5, 21, TEAL, { face: 'display' });
      p.curve([-20, 13, 0, 8, 19, 12], AMBER, 2.4);
      p.oval(-1, -20, 2.6, 2.6, '#b38a4c', LINE, 1);
    },
    -0.05,
  );
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(34,40,84,.62)');
  shade.addColorStop(0.5, 'rgba(34,40,84,.34)');
  shade.addColorStop(1, 'rgba(34,40,84,.5)');
  p.rect(0, 0, w, h, shade);
}

/** The hallway behind the door, where the light is on. */
export function paintHallway(ctx: CanvasRenderingContext2D, w: number, h: number, p: CelPen): void {
  const b = new Brush(ctx, 41);
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#d99c55');
  wall.addColorStop(0.5, '#efc27c');
  wall.addColorStop(1, '#b87840');
  b.area((c) => c.rect(0, 0, w, h), wall, [0, 0, w, h], ['#f6d596', '#cf9450', '#e3b06a'], {
    count: 90,
    length: 70,
    width: 8,
    angle: 1.57,
    sway: 0.3,
    alpha: 0.35,
  });
  b.area((c) => c.rect(0, h - 36, w, 36), '#8f5f3a', [0, h - 36, w, 36], ['#a9764a', '#75492e'], {
    count: 24,
    length: 60,
    width: 5,
    sway: 0.05,
    alpha: 0.5,
  });
  p.rect(0, h - 40, w, 5, '#7a5136');
  p.rect(112, 52, 40, 50, '#7a5136');
  p.rect(116, 56, 32, 42, '#dfc890');
  p.path((c) => {
    c.moveTo(116, 98);
    c.lineTo(126, 78);
    c.lineTo(134, 88);
    c.lineTo(140, 80);
    c.lineTo(148, 98);
    c.closePath();
  }, '#8a9a6c');
  b.glow(w * 0.62, 20, 170, CREAM, 0.6);
}
