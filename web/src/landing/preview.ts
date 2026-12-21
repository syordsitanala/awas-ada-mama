import { fitCanvas, type FitOptions, type Surface } from '../game/engine/canvas';
import { createLoop } from '../game/engine/loop';
import { FONTS } from '../game/themes/chibi/palette';

export interface Scene {
  /** Paints cached sprites. Runs again when the canvas changes size. */
  prepare?(): void;
  draw(time: number): void;
}

export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The moment to show when the visitor asked for less motion. */
const STILL = 3.3;
const fontsReady = Promise.allSettled(FONTS.map((font) => document.fonts.load(font)));

export function getCanvas(selector: string): HTMLCanvasElement {
  const canvas = document.querySelector<HTMLCanvasElement>(selector);
  if (!canvas) throw new Error(`Missing canvas: ${selector}`);
  return canvas;
}

/**
 * Runs a scene only while its canvas is on screen. The scene is built the first time the canvas comes close, so a
 * visitor who never scrolls down never pays for it.
 */
export function mountPreview(
  canvas: HTMLCanvasElement,
  size: Partial<FitOptions> & Pick<FitOptions, 'width' | 'height'>,
  create: (surface: Surface) => Scene | Promise<Scene>,
): void {
  let scene: Scene | null = null;
  let building = false;
  let visible = false;

  const { surface } = fitCanvas(canvas, () => refresh(), { minScale: 1, maxScale: 2, ...size });
  const draw = (time: number) => {
    const { ctx, scale } = surface;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (size.alpha) ctx.clearRect(0, 0, size.width, size.height);
    scene?.draw(time);
  };
  const loop = createLoop((_dt, time) => draw(time));

  function refresh(): void {
    scene?.prepare?.();
    if (calm) draw(STILL);
  }

  async function build(): Promise<void> {
    building = true;
    await fontsReady;
    scene = await create(surface);
    refresh();
    canvas.classList.add('is-live');
    update();
  }

  function update(): void {
    if (visible && !scene && !building) void build();
    if (visible && scene && !calm) loop.start();
    else loop.stop();
  }

  new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    },
    { rootMargin: '120px' },
  ).observe(canvas);
}
