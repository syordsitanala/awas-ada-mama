import { ROOM_TEXT } from '../../content/room';
import { TAU } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import { Brush } from './brush';
import type { Wind } from './wind';
import { LINE, PAPER } from './palette';
import type { CelPen } from './pen';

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
  p.text(ROOM_TEXT.book, 485, 411, 10, '#a8322d');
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
