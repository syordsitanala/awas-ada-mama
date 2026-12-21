import { INK, WHITE } from '../palette';
import type { ChibiPen } from '../pen';
import { drawGosip } from './gosip';
import { drawKucing } from './kucing';
import { drawMenantu } from './menantu';
import { drawNaga } from './naga';
import { drawPocong } from './pocong';
import { drawRumus } from './rumus';
import { SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';
import { drawSemut } from './semut';

export const TV_SCENES: Readonly<Record<string, TvScene>> = {
  rumus: drawRumus,
  kucing: drawKucing,
  menantu: drawMenantu,
  naga: drawNaga,
  pocong: drawPocong,
  gosip: drawGosip,
  semut: drawSemut,
};

const CORNER = 18;

/** A show behind glass, with its top left at the origin. `noise` is 1 right after a channel change. */
export function drawTvPicture(p: ChibiPen, channelId: string, t: number, hot: boolean, noise = 0): void {
  const { ctx } = p;
  ctx.save();
  p.traceBox(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, CORNER);
  ctx.clip();
  TV_SCENES[channelId](p, t, hot);
  if (noise > 0.45) drawNoise(p);
  for (let y = 0; y < SCREEN_HEIGHT; y += 4) p.rect(0, y, SCREEN_WIDTH, 1.4, 'rgba(59,36,64,.06)');
  p.poly([18, 0, 62, 0, 22, SCREEN_HEIGHT, -22, SCREEN_HEIGHT], 'rgba(255,255,255,.12)');
  if (hot) {
    const glow = `rgba(255,240,120,${0.6 + 0.4 * Math.sin(t * 10)})`;
    p.box(3, 3, SCREEN_WIDTH - 6, SCREEN_HEIGHT - 6, 15, null, glow, 6);
  }
  ctx.restore();
  p.box(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, CORNER, null, INK, 3.2);
}

function drawNoise(p: ChibiPen): void {
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 'rgba(235,240,255,.55)');
  for (let i = 0; i < 70; i++) {
    const shade = Math.random() > 0.5 ? WHITE : 'rgba(59,36,64,.55)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 14, 3, shade);
  }
}
