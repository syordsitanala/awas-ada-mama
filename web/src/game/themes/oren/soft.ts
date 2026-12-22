export const DARK = '0,0,0';
export const LIGHT = '255,255,255';

/** A stroke with soft edges: a tabby stripe, or a fold in a shirt. */
export function stripe(m: CanvasRenderingContext2D, points: readonly number[], width: number, tone: string): void {
  m.strokeStyle = tone;
  m.lineCap = 'round';
  m.lineJoin = 'round';
  for (const [size, alpha] of [
    [1.7, 0.28],
    [1, 0.4],
    [0.5, 0.5],
  ]) {
    m.globalAlpha = alpha;
    m.lineWidth = width * size;
    m.beginPath();
    m.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length - 2; i += 2) {
      const [x, y] = [points[i], points[i + 1]];
      m.quadraticCurveTo(x, y, (x + points[i + 2]) / 2, (y + points[i + 3]) / 2);
    }
    m.lineTo(points[points.length - 2], points[points.length - 1]);
    m.stroke();
  }
  m.globalAlpha = 1;
}

/** A soft spot of light or shade. */
export function spot(
  m: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rgb: string,
  alpha: number,
) {
  m.save();
  m.translate(x, y);
  m.scale(rx, ry);
  const glow = m.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, `rgba(${rgb},${alpha})`);
  glow.addColorStop(0.55, `rgba(${rgb},${alpha * 0.62})`);
  glow.addColorStop(1, `rgba(${rgb},0)`);
  m.fillStyle = glow;
  m.fillRect(-1, -1, 2, 2);
  m.restore();
}

/** Control points of a curve, and how wide it is in the middle. */
export type Fold = readonly [points: readonly number[], width: number];

/** Creases in cloth: a dark valley with a light ridge beside it, both thin at the ends. */
export function paintFolds(m: CanvasRenderingContext2D, folds: readonly Fold[]): void {
  for (const [points, width] of folds) {
    for (const [rgb, alpha, shift] of [
      [LIGHT, 0.06, -width * 0.85],
      [DARK, 0.115, 0],
    ] as const) {
      m.fillStyle = `rgba(${rgb},${alpha})`;
      for (const size of [2.4, 1.6, 0.95, 0.45]) {
        m.beginPath();
        traceTaper(m, points, width * size, shift);
        m.fill();
      }
    }
  }
}

const STEPS = 12;

/** A brush stroke that starts and ends with nothing. */
export function traceTaper(m: CanvasRenderingContext2D, points: readonly number[], width: number, shift = 0): void {
  const edge = (side: number, i: number) => {
    const t = i / STEPS;
    const [x, y] = bezier(points, t);
    const [ax, ay] = bezier(points, Math.max(0, t - 0.02));
    const [bx, by] = bezier(points, Math.min(1, t + 0.02));
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const reach = shift + side * (width / 2) * Math.sin(t * Math.PI) ** 0.8;
    m.lineTo(x - ((by - ay) / length) * -reach, y + ((bx - ax) / length) * reach);
  };
  m.moveTo(points[0], points[1]);
  for (let i = 0; i <= STEPS; i++) edge(-1, i);
  for (let i = STEPS; i >= 0; i--) edge(1, i);
  m.closePath();
}

/** Any number of control points, as a flat list. */
export function bezier(points: readonly number[], t: number): readonly [number, number] {
  const p = [...points];
  for (let n = p.length / 2 - 1; n > 0; n--) {
    for (let i = 0; i < n * 2; i++) p[i] += (p[i + 2] - p[i]) * t;
  }
  return [p[0], p[1]];
}
