import { lerp } from '../../render/math';
import { mix, type Brush } from './brush';

export interface CloudTones {
  readonly shade: string;
  readonly body: string;
  readonly light: string;
  readonly rim: string;
}

export const NIGHT_CLOUD: CloudTones = { shade: '#26345f', body: '#36507c', light: '#587c9c', rim: '#93b4bd' };

/**
 * A towering cloud with a flat base at `y`. It is built from a few heaps, back to front. Inside a heap the tones run
 * together, so the puffs read as one mass with light on one side.
 */
export function paintCloud(b: Brush, x: number, y: number, w: number, h: number, tones: CloudTones, lit = 1): void {
  const heaps = Math.max(2, Math.round(w / 34));
  const order = Array.from({ length: heaps }, (_, i) => (i + 0.5) / heaps).sort(
    (one, other) => Math.abs(one - 0.5) - Math.abs(other - 0.5),
  );
  for (const at of order) {
    const dome = Math.sqrt(1 - (2 * at - 1) ** 2 * 0.9);
    const heapX = x + (at - 0.5) * w * 0.8;
    const heapW = (w / heaps) * 1.15;
    const heapH = h * dome * b.between(0.72, 1);
    const puffs = Array.from({ length: 13 }, () => {
      const up = b.rng();
      const r = heapH * b.between(0.12, 0.23) * (1.15 - up * 0.45);
      const spread = heapW * (0.62 - up * 0.34);
      return [heapX + b.between(-spread, spread), y - r * 0.6 - (heapH - r * 1.4) * up, r] as const;
    });
    const pass = (color: string, dx: number, dy: number, size: number, from: number, alpha = 1) => {
      for (const [px, py, r] of puffs) {
        if (y - py < heapH * from) continue;
        b.dab(px + lit * r * dx, py + r * dy, r * size, r * size * 0.92, color, alpha);
      }
    };
    pass(tones.shade, -0.1, 0.24, 1.14, 0);
    pass(tones.body, 0, 0, 1, 0.08);
    pass(mix(tones.body, tones.light, 0.55), 0.18, -0.16, 0.8, 0.22);
    pass(tones.light, 0.3, -0.3, 0.6, 0.4);
    pass(tones.rim, 0.44, -0.46, 0.34, 0.55, 0.85);
  }
  for (let i = 0; i < 9; i++) {
    b.stroke(x + b.between(-0.34, 0.34) * w, y + b.between(-0.07, 0.04) * h, w * 0.45, h * 0.1, 0, tones.shade, 0.5);
  }
}

/** Leaves in dabs: dark mass first, lit leaves last and towards the light. */
export function paintFoliage(
  b: Brush,
  x: number,
  y: number,
  rx: number,
  ry: number,
  tones: readonly string[],
  leaf: number,
  lit = 1,
): void {
  tones.forEach((tone, layer) => {
    const depth = layer / Math.max(1, tones.length - 1);
    const count = Math.round((((rx * ry) / (leaf * leaf)) * 2.2) / (1 + depth * 1.6));
    for (let i = 0; i < count; i++) {
      const angle = b.between(0, Math.PI * 2);
      const reach = Math.sqrt(b.rng()) * (1 - depth * 0.22);
      const px = x + Math.cos(angle) * rx * reach + lit * rx * 0.2 * depth;
      const py = y + Math.sin(angle) * ry * reach - ry * 0.24 * depth;
      b.dab(px, py, leaf * b.between(0.6, 1.15), leaf * b.between(0.3, 0.6), tone, 0.95, b.between(-1.1, 1.1));
    }
  });
}

/** Coconut palm with its foot at (x, y). `lean` moves the crown sideways. */
export function paintPalm(
  b: Brush,
  x: number,
  y: number,
  height: number,
  lean: number,
  tones: readonly string[],
): void {
  const { ctx } = b;
  const [dark, mid, light] = tones;
  const top: [number, number] = [x + lean, y - height];
  ctx.lineCap = 'round';
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    b.dab(x + lean * t * t, y - height * t, height * lerp(0.032, 0.017, t), height * 0.026, i % 3 ? dark : mid);
  }
  for (let i = 0; i < 11; i++) {
    const side = i % 2 ? 1 : -1;
    const spread = b.between(0.25, 1);
    const reach = height * b.between(0.34, 0.46);
    const endX = top[0] + side * reach * spread;
    const endY = top[1] + reach * (spread * 0.7 - 0.34);
    const bendX = top[0] + side * reach * 0.5 * spread;
    const bendY = top[1] - reach * b.between(0.24, 0.42);
    for (let k = 1; k <= 18; k++) {
      const t = k / 18;
      const px = lerp(lerp(top[0], bendX, t), lerp(bendX, endX, t), t);
      const py = lerp(lerp(top[1], bendY, t), lerp(bendY, endY, t), t);
      const length = reach * 0.3 * Math.sin(Math.PI * Math.min(0.98, t * 0.86 + 0.12));
      ctx.lineWidth = Math.max(0.6, height * 0.011);
      ctx.strokeStyle = b.pick(i > 6 ? [mid, light] : [dark, mid]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + side * length * 0.3, py + length * 0.4, px + side * length * 0.35, py + length);
      ctx.stroke();
    }
  }
}

/** One big banana leaf from (x, y) to its tip, with a pale rib and torn edges. */
export function paintBananaLeaf(
  b: Brush,
  x: number,
  y: number,
  length: number,
  angle: number,
  width: number,
  tones: readonly string[],
): void {
  const { ctx } = b;
  const [dark, mid, light] = tones;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const half = (side: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const steps = 13;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const reach = Math.sin(Math.PI * Math.pow(t, 0.8)) * width * side;
      ctx.lineTo(length * t, reach + length * 0.16 * t * t);
      if (b.rng() < 0.4 && i < steps - 1) ctx.lineTo(length * (t + 0.01), reach * 0.55 + length * 0.16 * t * t);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  half(1, dark);
  half(-1, mid);
  ctx.lineCap = 'round';
  for (let i = 1; i < 16; i++) {
    const t = i / 16;
    const reach = Math.sin(Math.PI * Math.pow(t, 0.8)) * width;
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = light;
    ctx.lineWidth = width * 0.05;
    ctx.beginPath();
    ctx.moveTo(length * t, length * 0.16 * t * t);
    ctx.lineTo(length * (t + 0.05), -reach * 0.86 + length * 0.16 * t * t);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = mix(light, '#ffffff', 0.25);
  ctx.lineWidth = Math.max(0.8, width * 0.1);
  ctx.beginPath();
  ctx.moveTo(-length * 0.1, 0);
  ctx.quadraticCurveTo(length * 0.5, 0, length, length * 0.16);
  ctx.stroke();
  ctx.restore();
}

/** Flooded rice fields between two heights: bands of water and rows of young rice that grow towards the viewer. */
export function paintRiceFields(
  b: Brush,
  [x, y, w, h]: readonly [number, number, number, number],
  water: readonly [far: string, near: string],
  rice: readonly [far: string, near: string],
  shine: string,
): void {
  const { ctx } = b;
  const bands = 7;
  for (let i = 0; i < bands; i++) {
    const near = (i / bands) ** 1.7;
    const next = ((i + 1) / bands) ** 1.7;
    const top = y + h * near;
    const depth = h * (next - near);
    const bow = depth * b.between(-0.5, 0.5);
    const tone = mix(water[0], water[1], near);
    const band = (c: CanvasRenderingContext2D) => {
      c.moveTo(x, top);
      c.quadraticCurveTo(x + w * b.between(0.3, 0.7), top + bow, x + w, top + bow * 0.3);
      c.lineTo(x + w, y + h);
      c.lineTo(x, y + h);
      c.closePath();
    };
    b.area(
      band,
      tone,
      [x, top, w, depth * 1.4],
      [mix(tone, shine, 0.16), mix(tone, shine, 0.3), mix(tone, '#101a33', 0.3)],
      {
        count: Math.round(18 + near * 26),
        length: w * 0.2,
        width: 1 + depth * 0.1,
        sway: 0.04,
        alpha: 0.5,
      },
    );
    // Earth bank between two fields.
    ctx.strokeStyle = mix(rice[0], '#14182c', 0.35 + near * 0.2);
    ctx.lineWidth = 0.8 + depth * 0.09;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.quadraticCurveTo(x + w * 0.5, top + bow, x + w, top + bow * 0.3);
    ctx.stroke();
    const rows = 2 + Math.round(near * 2);
    for (let row = 0; row < rows; row++) {
      const rowY = top + depth * ((row + 0.75) / rows);
      const size = 1.2 + depth * 0.2;
      for (let px = x + b.between(0, size * 2); px < x + w; px += size * b.between(1.5, 2.6)) {
        const tuft = mix(rice[0], rice[1], Math.min(1, near + b.between(-0.15, 0.35)));
        for (let blade = -1; blade <= 1; blade++) {
          ctx.strokeStyle = tuft;
          ctx.lineWidth = Math.max(0.5, size * 0.16);
          ctx.beginPath();
          ctx.moveTo(px, rowY);
          ctx.lineTo(px + blade * size * 0.4 + b.between(-0.3, 0.3), rowY - size * b.between(0.7, 1.2));
          ctx.stroke();
        }
      }
    }
  }
}

/** Hills from edge to edge. `tops` are the heights along the way. */
export function paintRidge(
  b: Brush,
  [w, bottom, foot]: readonly [width: number, bottom: number, foot: number],
  tops: readonly number[],
  base: string,
  tones: readonly string[],
): void {
  const step = (w + 8) / (tops.length - 1);
  const top = Math.min(...tops);
  const shape = (c: CanvasRenderingContext2D) => {
    c.moveTo(-4, bottom);
    c.lineTo(-4, tops[0]);
    for (let i = 1; i < tops.length; i++) {
      c.quadraticCurveTo(-4 + (i - 0.5) * step, (tops[i - 1] + tops[i]) / 2 - 2, -4 + i * step, tops[i]);
    }
    c.lineTo(w + 4, bottom);
    c.closePath();
  };
  b.area(shape, base, [0, top, w, foot - top + 8], tones, {
    count: Math.round(w * 0.26),
    length: 26,
    width: 4,
    angle: 0.4,
    sway: 0.7,
    alpha: 0.45,
  });
}
