import { LINE, WHITE } from '../palette';
import type { SketchPen } from '../pen';
import { drawGosip } from './gosip';
import { drawKucing } from './kucing';
import { drawMenantu } from './menantu';
import { drawNaga } from './naga';
import { drawPocong } from './pocong';
import { drawRumus } from './rumus';
import { SCREEN_HEIGHT, SCREEN_WIDTH, type TvScene } from './scene';
import { drawSemut } from './semut';

const TV_SCENES: Readonly<Record<string, TvScene>> = {
  rumus: drawRumus,
  kucing: drawKucing,
  menantu: drawMenantu,
  naga: drawNaga,
  pocong: drawPocong,
  gosip: drawGosip,
  semut: drawSemut,
};

/** A show behind glass, with its top left at the origin. `noise` is 1 right after a channel change. */
export function drawTvPicture(p: SketchPen, channelId: string, t: number, hot: boolean, noise = 0): void {
  const { ctx } = p;
  ctx.save();
  p.traceBox(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 22);
  ctx.clip();
  TV_SCENES[channelId](p, t, hot);
  if (noise > 0.45) drawNoise(p);
  p.poly([20, 0, 58, 0, 22, SCREEN_HEIGHT, -16, SCREEN_HEIGHT], 'rgba(255,255,255,.16)');
  if (hot) {
    const glow = `rgba(255,236,140,${0.65 + 0.35 * Math.sin(t * 10)})`;
    p.box(3, 3, SCREEN_WIDTH - 6, SCREEN_HEIGHT - 6, 19, null, glow, 7);
  }
  ctx.restore();
  p.tile(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 22, null, LINE, 2.8);
}

function drawNoise(p: SketchPen): void {
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 'rgba(255,250,241,.6)');
  for (let i = 0; i < 70; i++) {
    const shade = i % 2 ? WHITE : 'rgba(91,70,80,.45)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 14, 3, shade);
  }
}
