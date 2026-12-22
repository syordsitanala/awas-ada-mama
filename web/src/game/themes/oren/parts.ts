import { paintSprite, type Sprite } from '../../render/sprite';

export type Box = readonly [x: number, y: number, w: number, h: number];

/** One piece of a puppet: a sprite, and where it goes in the units of that puppet. */
export interface Part {
  readonly image: Sprite;
  readonly box: Box;
}

/** `density` is real pixels per unit. */
export function paintPart(box: Box, density: number, paint: (ctx: CanvasRenderingContext2D) => void): Part {
  const [x, y, w, h] = box;
  const image = paintSprite(w, h, density, (ctx) => {
    ctx.translate(-x, -y);
    paint(ctx);
  });
  return { image, box };
}

export function drawPart(ctx: CanvasRenderingContext2D, { image, box: [x, y, w, h] }: Part): void {
  ctx.drawImage(image, x, y, w, h);
}

/** The same parts with fewer pixels: big sprites shimmer when they are drawn small. */
export function shrink<T extends Readonly<Record<string, Part>>>(parts: T, by: number): T {
  const smaller = Object.entries(parts).map(([name, { image, box }]) => {
    const [, , w, h] = box;
    const copy = paintSprite(w, h, (image.width / w) * by, (ctx) => {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, w, h);
    });
    return [name, { image: copy, box }] as const;
  });
  return Object.fromEntries(smaller) as Record<string, Part> as T;
}
