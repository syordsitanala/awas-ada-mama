/** Something painted once and then only copied to the screen. */
export type Sprite = HTMLCanvasElement;

/** Paints on a canvas of its own. `scale` is real pixels per drawing unit. */
export function paintSprite(
  width: number,
  height: number,
  scale: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): Sprite {
  const sprite = document.createElement('canvas');
  sprite.width = Math.ceil(width * scale);
  sprite.height = Math.ceil(height * scale);
  const ctx = sprite.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.scale(scale, scale);
  paint(ctx);
  return sprite;
}
