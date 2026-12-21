import { CREAM, LINE, PINK, SCALE, SCALE_LIGHT, SCALE_SHADE } from '../palette';
import type { Points, SketchPen } from '../pen';
import { drawFace, type Look } from './face';

/** Wide and heavy at the bottom, like a rice cake. About 108 units across. */
const SKULL: Points = [
  ...[0, -45, 27, -41, 46, -24, 54, 3, 48, 28, 28, 42],
  ...[0, 46, -28, 42, -48, 28, -54, 3, -46, -24, -27, -41],
];
const EDGE_SCALES = 9;
/** Where the scales on the forehead meet, from right to left. */
const FRINGE = [55, 34, 12, -12, -34, -55];

export interface Head {
  readonly look: Look;
  readonly turn: number;
  /** 0 lies flat, 1 has every scale standing on end. */
  readonly bristle?: number;
  readonly skin?: string;
}

/** A pangolin's head: a bare face in a hood of scales. The origin is its middle. */
export function drawHead(p: SketchPen, { look, turn, bristle = 0, skin = CREAM }: Head, t: number): void {
  for (const side of [-1, 1]) {
    p.round(side * 52 - turn * 4, -2, 9, 10, SCALE);
    p.oval(side * 53.5 - turn * 4, -1, 4.4, 5.4, PINK);
  }
  p.blob(SKULL, skin, LINE, 2.7);
  drawHood(p, turn, bristle);
  drawFace(p, look, turn, t);
}

function drawHood(p: SketchPen, turn: number, bristle: number): void {
  const shift = turn * 5;
  p.path(
    (c) => {
      traceEdge(c, bristle);
      for (let i = 1; i < FRINGE.length; i++) {
        const [from, to] = [fringePoint(i - 1, shift), fringePoint(i, shift)];
        c.quadraticCurveTo((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 15, to[0], to[1]);
      }
      c.closePath();
    },
    SCALE,
    LINE,
    2.5,
  );
  for (const x of [-33, -11, 11, 33]) scalePlate(p, x + shift * 0.8, -25 + Math.abs(x) * 0.22, 10);
  for (const x of [-21, 0, 21]) scalePlate(p, x + shift * 0.6, -36 + Math.abs(x) * 0.14, 9);
}

function fringePoint(i: number, shift: number): [number, number] {
  const x = FRINGE[i];
  const inside = 1 - (x / 55) ** 2;
  return [x + shift * inside, 10 - 27 * inside];
}

/** Over the top from the left cheek to the right one. Scales that stand on end have points. */
function traceEdge(c: CanvasRenderingContext2D, bristle: number): void {
  const spot = (i: number, reach: number) => {
    const angle = Math.PI * (0.94 + (i / EDGE_SCALES) * 1.12);
    return [Math.cos(angle) * 55 * reach, 1 + Math.sin(angle) * 48 * reach] as const;
  };
  c.moveTo(...spot(0, 1));
  for (let i = 0; i < EDGE_SCALES; i++) {
    if (bristle > 0.15) {
      c.lineTo(...spot(i + 0.5, 1.04 + bristle * 0.36));
      c.lineTo(...spot(i + 1, 1));
    } else {
      c.quadraticCurveTo(...spot(i + 0.5, 1.1), ...spot(i + 1, 1));
    }
  }
}

/** One scale, lying over the next one like a roof tile. */
export function scalePlate(p: SketchPen, x: number, y: number, size: number, rotation = 0): void {
  p.at(
    x,
    y,
    () => {
      p.path((c) => {
        c.moveTo(-size, -size * 0.7);
        c.bezierCurveTo(-size, size * 0.4, -size * 0.4, size * 0.8, 0, size * 0.8);
        c.bezierCurveTo(size * 0.4, size * 0.8, size, size * 0.4, size, -size * 0.7);
      }, SCALE);
      p.oval(-size * 0.15, -size * 0.1, size * 0.5, size * 0.42, SCALE_LIGHT);
      const [w, h] = [size * 0.98, size * 0.8];
      p.sketch([-w, -h * 0.6, -w * 0.7, h * 0.35, 0, h, w * 0.7, h * 0.35, w, -h * 0.6], SCALE_SHADE, 2);
    },
    rotation,
  );
}

export interface Tail {
  readonly x: number;
  readonly y: number;
  readonly length: number;
  readonly width: number;
  /** In radians: 0 lies on the ground, 1.2 points up. It always goes to the left. */
  readonly lift: number;
}

export function drawTail(p: SketchPen, { x, y, length, width, lift }: Tail): void {
  const tipX = x - Math.cos(lift) * length;
  const tipY = y - Math.sin(lift) * length;
  const [bendX, bendY] = [x - length * 0.72, y - 2 - Math.max(0, lift) * 6];
  const spot = (u: number) => {
    const v = 1 - u;
    const px = v * v * x + 2 * v * u * bendX + u * u * tipX;
    const py = v * v * y + 2 * v * u * bendY + u * u * tipY;
    const angle = Math.atan2(v * (bendY - y) + u * (tipY - bendY), v * (bendX - x) + u * (tipX - bendX));
    return { px, py, angle, half: (width / 2) * (1 - u) ** 0.6 + width * 0.12 };
  };
  const edge = (u: number, side: number) => {
    const { px, py, angle, half } = spot(u);
    return [px - Math.sin(angle) * half * side, py + Math.cos(angle) * half * side];
  };
  const along = [0, 0.3, 0.6, 0.88];
  const outline = [
    ...along.flatMap((u) => edge(u, 1)),
    tipX,
    tipY,
    ...[...along].reverse().flatMap((u) => edge(u, -1)),
  ];
  p.blob(outline, SCALE, LINE, 2.5);
  for (const u of [0.22, 0.45, 0.68]) {
    const { px, py, angle, half } = spot(u);
    scalePlate(p, px, py, half * 0.66, angle + Math.PI / 2);
  }
}
