/** Runs in the browser. Draws every picture we ship with the game's own art and hands it to render-art.ts. */
import { STAGE_HEIGHT, STAGE_WIDTH } from '../src/game/engine/canvas';
import { TAU } from '../src/game/render/math';
import type { CreateTheme } from '../src/game/render/theme';
import { createDemo } from '../src/landing/demo';
import { createChibi } from '../src/game/themes/chibi';
import { drawKaptenHead } from '../src/game/themes/chibi/characters/kapten';
import { drawKeyVisual } from '../src/game/themes/chibi/keyvisual';
import { FONTS } from '../src/game/themes/chibi/palette';
import { ChibiPen } from '../src/game/themes/chibi/pen';
import { drawTvSet } from '../src/game/themes/chibi/props';
import { createGhibli } from '../src/game/themes/ghibli';
import { FONTS as NIGHT_FONTS } from '../src/game/themes/ghibli/palette';

interface Picture {
  readonly file: string;
  readonly width: number;
  readonly height: number;
  draw(ctx: CanvasRenderingContext2D, scale: number): void;
}

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

/** Kapten Kucing on a sunburst. All icons use a 100 unit square. */
function drawIcon(ctx: CanvasRenderingContext2D, radius: number): void {
  const p = new ChibiPen(ctx);
  ctx.save();
  p.traceBox(0, 0, 100, 100, radius);
  ctx.clip();
  p.rect(0, 0, 100, 100, '#ffd84d');
  for (let i = 0; i < 8; i++) p.at(50, 54, () => p.poly([0, 0, 90, -18, 90, 18], '#ffb43a'), (i * TAU) / 8 + 0.2);
  ctx.restore();
  p.at(50, 58, () => drawKaptenHead(p, 1, true), 0, 1.06);
}

const icon = (file: string, size: number, radius: number): Picture => ({
  file,
  width: size,
  height: size,
  draw(ctx) {
    ctx.scale(size / 100, size / 100);
    drawIcon(ctx, radius);
  },
});

/** Seven seconds into a night that plays itself. */
const screenshot = (file: string, create: CreateTheme, seed: number): Picture => ({
  file,
  width: STAGE_WIDTH,
  height: STAGE_HEIGHT,
  draw(ctx, scale) {
    const theme = create({ surface: { ctx, scale }, calm: false });
    const demo = createDemo(theme.channels, seed);
    theme.prepare();
    for (let t = 0; t < 7; t += 0.05) {
      demo.advanceTo(t);
      demo.draw(theme, t);
    }
  },
});

const PICTURES: readonly Picture[] = [
  icon('public/landing/favicon.png', 96, 24),
  icon('public/landing/apple-touch-icon.png', 180, 0),
  {
    file: 'public/landing/share.jpg',
    width: 1200,
    height: 630,
    draw(ctx) {
      ctx.scale(1.25, 1.25);
      ctx.translate(0, -8);
      const p = new ChibiPen(ctx);
      drawKeyVisual(p, 'title', 4.4, false);
      p.at(480, 394, () => {
        ctx.scale(1.02, 1.02);
        ctx.translate(-743, -222);
        drawTvSet(p, 5.6, { channelId: 'kucing', channel: 1, hot: true, noise: 0 });
      });
    },
  },
  screenshot('public/landing/screen-chibi.webp', createChibi, 21),
  screenshot('public/landing/screen-pasar-malam.webp', createGhibli, 21),
];

await Promise.all([...FONTS, ...NIGHT_FONTS].map((font) => document.fonts.load(font)));
for (const { file, width, height, draw } of PICTURES) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  draw(ctx, 1);
  const type = TYPES[file.split('.').at(-1) ?? 'png'];
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  await fetch(`/__art/save?file=${file}`, { method: 'POST', body: blob });
}
await fetch('/__art/done', { method: 'POST' });
