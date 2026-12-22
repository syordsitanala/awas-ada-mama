import { paintSprite, type Sprite } from '../../../render/sprite';
import type { Troupe } from '../characters/cat';
import { AMBER } from '../palette';
import type { FilmPen } from '../pen';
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

/** Everything a TV picture needs. */
export interface Broadcast {
  readonly cast: Troupe;
  /** Scan lines and reflections. */
  readonly glass: Sprite;
}

export function paintGlass(scale: number): Sprite {
  return paintSprite(SCREEN_WIDTH, SCREEN_HEIGHT, scale, (ctx) => {
    ctx.fillStyle = 'rgba(4,14,20,.13)';
    for (let y = 0; y < SCREEN_HEIGHT; y += 2.5) ctx.fillRect(0, y, SCREEN_WIDTH, 1.1);
    const bulge = ctx.createRadialGradient(106, 72, 60, 106, 75, 134);
    bulge.addColorStop(0, 'rgba(4,14,20,0)');
    bulge.addColorStop(1, 'rgba(4,14,20,.62)');
    ctx.fillStyle = bulge;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.fillStyle = 'rgba(255,255,255,.1)';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(66, 0);
    ctx.quadraticCurveTo(40, 60, 22, SCREEN_HEIGHT);
    ctx.lineTo(-20, SCREEN_HEIGHT);
    ctx.fill();
  });
}

/** A show behind glass, with its top left at the origin. `noise` is 1 right after a channel change. */
export function drawTvPicture(
  p: FilmPen,
  { cast, glass }: Broadcast,
  channelId: string,
  t: number,
  hot: boolean,
  noise = 0,
): void {
  const { ctx } = p;
  ctx.save();
  p.traceBox(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 18);
  ctx.clip();
  TV_SCENES[channelId](p, cast, t, hot);
  if (noise > 0.45) drawNoise(p);
  ctx.drawImage(glass, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  if (hot) {
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10);
    p.box(2, 2, SCREEN_WIDTH - 4, SCREEN_HEIGHT - 4, 17, null, AMBER, 6);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawNoise(p: FilmPen): void {
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 'rgba(120,136,142,.75)');
  for (let i = 0; i < 90; i++) {
    const shade = i % 2 ? 'rgba(255,255,255,.8)' : 'rgba(8,18,24,.7)';
    p.rect(Math.random() * SCREEN_WIDTH, Math.random() * SCREEN_HEIGHT, 16, 2.4, shade);
  }
}
