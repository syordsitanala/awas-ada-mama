import { ROOM_TEXT } from '../../content/room';
import { paintBoard } from './board';
import { mix, type Box, type Brush } from './brush';
import { CREAM, PAPER } from './palette';
import type { CelPen } from './pen';

/** Top left of the picture on the TV. */
export const SCREEN = { x: 620, y: 160 } as const;

/** Crocheted cloth with a scalloped edge that hangs over a rim at height `y`. */
function paintLace(b: Brush, p: CelPen, x: number, y: number, w: number, drop: number, scallop: number): void {
  const count = Math.round(w / scallop);
  const step = w / count;
  const cloth = (c: CanvasRenderingContext2D) => {
    c.moveTo(x, y);
    c.lineTo(x, y + drop);
    for (let i = 0; i < count; i++) {
      c.quadraticCurveTo(x + (i + 0.5) * step, y + drop + step * 0.75, x + (i + 1) * step, y + drop);
    }
    c.lineTo(x + w, y);
    c.closePath();
  };
  b.area(cloth, '#dccfae', [x, y, w, drop + step], ['#eee2c2', '#c3b492', '#d2c4a0'], {
    count: Math.round(w / 7),
    length: 26,
    width: 3,
    angle: 1.4,
    sway: 0.6,
    alpha: 0.4,
  });
  for (let i = 0; i < count; i++) {
    const cx = x + (i + 0.5) * step;
    p.oval(cx, y + drop * 0.86, step * 0.15, step * 0.15, 'rgba(84,54,40,.65)');
    for (let k = 0; k < 5; k++) {
      const angle = Math.PI * (0.1 + 0.2 * k);
      const size = step * 0.055;
      const px = cx + Math.cos(angle) * step * 0.3;
      p.oval(px, y + drop * 0.86 + Math.sin(angle) * step * 0.3, size, size, 'rgba(84,54,40,.55)');
    }
  }
  p.path(cloth, null, 'rgba(75,50,38,.55)', 1);
}

export function paintSideboard(b: Brush, p: CelPen): void {
  const { ctx } = b;
  b.dab(744, 428, 156, 9, '#160d18', 0.6);
  paintBoard(b, [606, 350, 276, 74], '#5d3c2a', 26);
  const inside: Box = [620, 366, 248, 50];
  p.rect(...inside, '#2b1a1c');
  b.scumble([626, 370, 236, 40], ['#33201f', '#241519'], { count: 24, length: 60, width: 5, alpha: 0.5 });
  paintJar(b, p, 646, 414, 15, 34, '#d6a45c');
  paintJar(b, p, 680, 414, 13, 28, '#e4d3a4');
  // The biscuit tin that never holds biscuits.
  p.box(702, 384, 56, 30, 3, '#4d7a80');
  p.rect(702, 390, 56, 14, '#d9c08a');
  p.text(ROOM_TEXT.tin.label, 730, 401, 10, '#4b3226');
  p.box(700, 380, 60, 7, 2.5, '#6b979a');
  p.rect(704, 408, 52, 3, 'rgba(20,12,20,.3)');
  for (const [x, w, h, color] of [
    [772, 9, 36, '#7a8a5c'],
    [782, 11, 32, '#a77d4c'],
    [794, 8, 38, '#5b7088'],
    [803, 10, 30, '#b59a6c'],
  ] as const) {
    p.rect(x, 415 - h, w, h, color);
    p.rect(x, 415 - h, 2, h, 'rgba(255,240,205,.3)');
    p.rect(x + 1, 415 - h + 6, w - 2, 2, 'rgba(40,24,24,.4)');
  }
  p.box(822, 398, 38, 16, 5, '#8b6a4f');
  p.box(824, 392, 34, 10, 4, '#69806c');
  ctx.fillStyle = 'rgba(16,9,16,.5)';
  ctx.fillRect(620, 366, 248, 7);
  paintBoard(b, [600, 344, 288, 12], '#7d5438', 16);
  paintBoard(b, [612, 424, 14, 8], '#4a2f23', 3);
  paintBoard(b, [862, 424, 14, 8], '#4a2f23', 3);
  paintLace(b, p, 628, 353, 232, 9, 14);
}

function paintJar(b: Brush, p: CelPen, x: number, bottom: number, half: number, h: number, crackers: string): void {
  p.box(x - half, bottom - h, half * 2, h, 5, 'rgba(170,196,190,.3)');
  for (let i = 0; i < 9; i++) {
    const tone = mix(crackers, '#8a5a38', b.between(0, 0.4));
    b.dab(
      x + b.between(-0.6, 0.6) * half,
      bottom - 4 - b.between(0, h * 0.62),
      half * 0.42,
      half * 0.3,
      tone,
      1,
      b.between(-1, 1),
    );
  }
  p.box(x - half, bottom - h, half * 2, h, 5, null, 'rgba(200,220,210,.55)', 1);
  p.rect(x - half + 3, bottom - h + 5, 2, h - 12, 'rgba(255,255,255,.45)');
  p.box(x - half - 1, bottom - h - 4, half * 2 + 2, 6, 2, '#6f4a33');
}

/** The wooden set. Its picture is drawn on top of the dark glass every frame. */
export function paintTvSet(b: Brush, p: CelPen): void {
  const { ctx } = b;
  for (const [x, y] of [
    [694, 82],
    [800, 88],
  ]) {
    p.line([744, 142, x, y], '#3c2b2c', 4.4);
    p.line([743.4, 142, x - 0.6, y], '#c9c2ae', 2);
    p.oval(x, y, 3.4, 3.4, '#d9c79a', '#4b3226', 1.2);
  }
  p.path((c) => c.ellipse(744, 142, 24, 10, 0, Math.PI, 0), '#49332c');
  b.dab(743, 349, 140, 6, '#140b14', 0.6);
  const body = (c: CanvasRenderingContext2D) => c.roundRect(600, 140, 286, 208, 18);
  b.area(body, '#8a5937', [600, 140, 286, 208], ['#6f452c', '#a06c42', '#7b4e31', '#b57f4e'], {
    count: 130,
    length: 120,
    width: 4,
    sway: 0.05,
    alpha: 0.45,
  });
  ctx.fillStyle = 'rgba(255,226,170,.35)';
  ctx.beginPath();
  ctx.roundRect(606, 143, 274, 4, 2);
  ctx.fill();
  p.path(body, null, '#3f281f', 2.4);
  p.box(608, 150, 236, 172, 28, '#c39a57');
  p.box(610.5, 152.5, 231, 167, 26, '#2a1b1d');
  p.box(614, 156, 224, 160, 23, '#130d16');
  for (let i = 0; i < 9; i++) p.box(850, 242 + i * 8.4, 26, 3.6, 1.8, '#4a2e22');
  p.box(850, 160, 26, 72, 8, '#5d3a28');
  p.box(690, 328, 72, 9, 4, '#c39a57');
  p.box(692, 329.4, 68, 2, 1, 'rgba(255,240,205,.6)');
  p.oval(790, 332.5, 3.4, 3.4, '#4a2e22');
  p.oval(806, 332.5, 3.4, 3.4, '#4a2e22');
  paintLace(b, p, 652, 137, 178, 8, 13);
  p.rect(652, 136, 178, 2.4, PAPER);
  ctx.fillStyle = 'rgba(30,17,22,.25)';
  ctx.fillRect(654, 152, 174, 3);
}

/** The channel knob turns; the other one is only there to look at. */
export function drawKnobs(p: CelPen, channel: number): void {
  for (const [y, turn] of [
    [180, channel * 1.1 - 2.2],
    [212, 0.6],
  ]) {
    p.oval(863, y, 11, 11, '#d9b877', '#3f281f', 1.8);
    p.oval(863, y, 7, 7, '#b38a4c');
    p.line([863, y, 863 + Math.cos(turn) * 9, y + Math.sin(turn) * 9], CREAM, 2.4);
  }
}
