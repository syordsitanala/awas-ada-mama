import { createRng } from '../../engine/rng';
import { clamp } from '../../render/math';
import type { Box } from './parts';

type Trace = (ctx: CanvasRenderingContext2D) => void;

export interface Coat {
  readonly box: Box;
  /** Outline of the body part, or letters. Hairs at the edge stick out of it. */
  readonly shape: Trace;
  /** Paints in greys: black becomes the darkest stripe, white becomes cream. Starts from middle grey. */
  readonly tones: Trace;
  /** Where the hairs point, in radians. */
  readonly flow: (x: number, y: number) => number;
  readonly length: number;
  /** Fewer and thicker hairs when above 1. */
  readonly coarse?: number;
}

/** An orange cat, from the deepest stripe to the cream of the chin. */
const RAMP = [
  '#45180a',
  '#6d2a0c',
  '#974114',
  '#ba5a1c',
  '#d47529',
  '#e68d3a',
  '#f0a452',
  '#f6bd77',
  '#fbd6a5',
  '#fff1dc',
];
const TONES = 26;
/** Pixels of the tone map per unit. */
const DETAIL = 2;
const LAYERS = [
  { step: 1.7, width: 1.3, reach: 1, lift: -0.07 },
  { step: 1.2, width: 0.7, reach: 1, lift: 0 },
  { step: 1, width: 0.36, reach: 1.15, lift: 0.06 },
];

function furColor(tone: number): readonly [number, number, number] {
  const at = clamp(tone, 0, 0.9999) * (RAMP.length - 1);
  const [from, to] = [RAMP[Math.floor(at)], RAMP[Math.floor(at) + 1]];
  const mix = (i: number) => {
    const [a, b] = [parseInt(from.slice(i, i + 2), 16), parseInt(to.slice(i, i + 2), 16)];
    return Math.round(a + (b - a) * (at % 1));
  };
  return [mix(1), mix(3), mix(5)];
}

/** The undercoat for every grey, a bit darker than the hairs on top. */
const UNDERCOAT = Array.from({ length: 256 }, (_, grey) => furColor(grey / 255 - 0.08));
const HAIR_COLORS = Array.from({ length: TONES }, (_, i) => `rgb(${furColor((i + 0.5) / TONES).join()})`);

/** Thousands of short hairs over an undercoat. Slow, so only for sprites. */
export function paintFur(ctx: CanvasRenderingContext2D, coat: Coat, seed: number): void {
  const { box, shape, tones, flow, length, coarse = 1 } = coat;
  const [x0, y0, w, h] = box;
  const rng = createRng(seed);
  const map = document.createElement('canvas');
  map.width = Math.ceil(w * DETAIL);
  map.height = Math.ceil(h * DETAIL);
  const m = map.getContext('2d', { willReadFrequently: true });
  if (!m) throw new Error('Canvas 2D is not available');
  m.scale(DETAIL, DETAIL);
  m.translate(-x0, -y0);
  m.fillStyle = '#808080';
  m.beginPath();
  shape(m);
  m.fill();
  m.globalCompositeOperation = 'source-atop';
  tones(m);

  const pixels = m.getImageData(0, 0, map.width, map.height);
  const { data } = pixels;
  const grey = new Float32Array(map.width * map.height);
  for (let i = 0; i < grey.length; i++) {
    grey[i] = data[i * 4 + 3] > 120 ? data[i * 4] / 255 : -1;
    const [r, g, b] = UNDERCOAT[data[i * 4]];
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
  }
  m.putImageData(pixels, 0, 0);
  ctx.drawImage(map, x0, y0, map.width / DETAIL, map.height / DETAIL);

  ctx.lineCap = 'round';
  for (const { step: wanted, width, reach, lift } of LAYERS) {
    const step = wanted * coarse;
    const hairs: number[][] = HAIR_COLORS.map(() => []);
    for (let y = y0; y < y0 + h; y += step) {
      for (let x = x0; x < x0 + w; x += step) {
        const [hx, hy] = [x + rng() * step, y + rng() * step];
        const tone = grey[Math.floor((hy - y0) * DETAIL) * map.width + Math.floor((hx - x0) * DETAIL)];
        if (!(tone >= 0)) continue;
        // Hairs stick together in locks.
        const lock = Math.sin(hx * 0.55 + Math.sin(hy * 0.4) * 2) * Math.sin(hy * 0.5 + Math.sin(hx * 0.33) * 2);
        const shade = clamp(tone + lift + lock * 0.035 + (rng() - 0.5) * 0.15, 0, 0.999);
        const angle = flow(hx, hy) + lock * 0.2 + (rng() - 0.5) * 0.4;
        hairs[Math.floor(shade * TONES)].push(hx, hy, angle, length * reach * (0.6 + rng() * 0.6));
      }
    }
    ctx.lineWidth = width * coarse;
    hairs.forEach((list, i) => {
      ctx.strokeStyle = HAIR_COLORS[i];
      ctx.beginPath();
      for (let k = 0; k < list.length; k += 4) {
        const [hx, hy, angle, reachOut] = [list[k], list[k + 1], list[k + 2], list[k + 3]];
        const bent = angle + (k % 8 ? 0.3 : -0.3);
        ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo(
          hx + Math.cos(angle) * reachOut * 0.55,
          hy + Math.sin(angle) * reachOut * 0.55,
          hx + Math.cos(bent) * reachOut,
          hy + Math.sin(bent) * reachOut,
        );
      }
      ctx.stroke();
    });
  }
}
