/** All drawing uses these units. The canvas scales them to real pixels. */
export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 540;

export interface Surface {
  readonly ctx: CanvasRenderingContext2D;
  /** Real pixels per drawing unit. */
  readonly scale: number;
}

export interface FittedCanvas {
  readonly surface: Surface;
  dispose(): void;
}

export interface FitOptions {
  readonly width: number;
  readonly height: number;
  readonly minScale: number;
  readonly maxScale: number;
  /** Lets the page show through. Off by default because opaque canvases draw faster. */
  readonly alpha?: boolean;
}

const STAGE: FitOptions = { width: STAGE_WIDTH, height: STAGE_HEIGHT, minScale: 1, maxScale: 2 };

/**
 * Keeps the canvas as sharp as the screen allows. `onResize` runs after every change of scale, never for the
 * first size. Scale moves in quarter steps so dragging a window edge does not repaint the sprites on every pixel.
 */
export function fitCanvas(canvas: HTMLCanvasElement, onResize: () => void, options = STAGE): FittedCanvas {
  const ctx = canvas.getContext('2d', { alpha: options.alpha ?? false });
  if (!ctx) throw new Error('Canvas 2D is not available');
  const surface = { ctx, scale: 0 };

  const fit = (): boolean => {
    const cssWidth = canvas.getBoundingClientRect().width || options.width;
    const wanted = (cssWidth * (window.devicePixelRatio || 1)) / options.width;
    const scale = Math.round(Math.min(Math.max(wanted, options.minScale), options.maxScale) * 4) / 4;
    if (scale === surface.scale) return false;
    surface.scale = scale;
    canvas.width = Math.round(options.width * scale);
    canvas.height = Math.round(options.height * scale);
    return true;
  };

  fit();
  const refit = () => {
    if (fit()) onResize();
  };
  const observer = new ResizeObserver(refit);
  observer.observe(canvas);
  window.addEventListener('resize', refit);

  return {
    surface,
    dispose() {
      observer.disconnect();
      window.removeEventListener('resize', refit);
    },
  };
}
