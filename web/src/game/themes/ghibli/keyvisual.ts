import { LOGO_LINES } from '../../content/ui';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { mod } from '../../render/math';
import { onTwos } from '../../render/pose';
import type { Screen } from '../../render/theme';
import { paintGlow } from './brush';
import { drawTinyKid } from './characters/kid';
import { DOORWAY } from './house';
import type { Wind } from './wind';
import { AMBER, CREAM, LINE } from './palette';
import type { CelPen } from './pen';
import { TITLE_HOUSE, TITLE_WHEEL, type Scenery } from './scenery';
import { drawKite } from './tv/kucing';
import { drawWheel } from './wheel';

/** `t` stands still for players who asked for less motion. */
type DrawScreen = (p: CelPen, art: Scenery, t: number, wind: Wind) => void;

const SCREENS: Record<Screen, DrawScreen> = { title: drawTitle, clear: drawClear, over: drawOver };

export function drawKeyVisual(p: CelPen, art: Scenery, screen: Screen, t: number, wind: Wind): void {
  SCREENS[screen](p, art, t, wind);
}

/** The wheel rises over the rice fields, and nobody in the village looks up. */
function drawTitle(p: CelPen, art: Scenery, t: number, wind: Wind): void {
  const { ctx } = p;
  const { x, y, r } = TITLE_WHEEL;
  const lift = Math.sin(t * 0.5) * 5;
  ctx.drawImage(art.eveningSky, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  paintGlow(ctx, x, y + lift, r * 2.1, '#ffca70', 0.62);
  drawWheel(p, x, y + lift, r, t * 0.1);
  ctx.drawImage(art.fields, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  for (let i = 0; i < 16; i++) {
    const shine = Math.max(0, Math.sin(t * 1.7 + i * 2.1));
    const sx = x + Math.sin(i * 12.9) * (60 + i * 5);
    const sy = 366 + i * 5;
    p.line([sx - 9 - i * 0.6, sy, sx + 9 + i * 0.6, sy], `rgba(255,226,150,${0.6 * shine})`, 1.6);
  }
  drawSmoke(p, TITLE_HOUSE.x + 84, TITLE_HOUSE.y - 44, t, wind);
  // Somebody is still watching TV.
  const flicker = 0.34 + 0.12 * Math.sin(t * 7.3) + 0.1 * Math.sin(t * 13.1);
  p.rect(TITLE_HOUSE.x - 38, TITLE_HOUSE.y - 36, 32, 23, `rgba(128,196,214,${flicker})`);
  drawFireflies(p, t);
  drawLogo(p, t);
}

/** Homework done: the wheel sails among the stars and takes the kid along. */
function drawClear(p: CelPen, art: Scenery, t: number): void {
  const { ctx } = p;
  ctx.drawImage(art.stars, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const fall = mod(t, 5.2) / 0.7;
  if (fall < 1) {
    const x = 560 - fall * 260;
    const y = 30 + fall * 110;
    const trail = ctx.createLinearGradient(x, y, x + 90, y - 38);
    trail.addColorStop(0, `rgba(255,244,214,${Math.sin(Math.PI * fall)})`);
    trail.addColorStop(1, 'rgba(255,244,214,0)');
    p.line([x, y, x + 90, y - 38], trail, 2.6);
  }
  const x = 812;
  const y = 232 + Math.sin(t * 0.7) * 7;
  const r = 152;
  const spin = t * 0.12 - 0.5;
  paintGlow(ctx, x, y, r * 2, '#ffca70', 0.6);
  drawWheel(p, x, y, r, spin);
  drawRider(p, x + Math.cos(spin) * r, y + Math.sin(spin) * r, t);
  p.at(136, 250 + Math.sin(t * 1.3) * 11, () => drawKite(p, t, false), Math.sin(t * 1.3 + 0.8) * 0.08 - 0.06, 1.5);
}

/** The kid leans out of one of the cages. */
function drawRider(p: CelPen, x: number, y: number, t: number): void {
  drawTinyKid(p, x, y + 17, 1.55, onTwos(t));
  p.rect(x - 13, y + 18, 26, 13, '#c98a4a');
  p.rect(x - 13, y + 18, 26, 3, 'rgba(255,240,205,.55)');
}

/** The fair has gone dark. Mama waits in the doorway. */
function drawOver(p: CelPen, art: Scenery, t: number, wind: Wind): void {
  const { ctx } = p;
  const { x, y, w, h } = DOORWAY;
  ctx.drawImage(art.rainyNight, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const breath = Math.sin(onTwos(t) * 2) * 0.8;
  ctx.drawImage(art.silhouette, x, y - breath, w, h + breath);
  drawRain(p, t, wind);
}

function drawRain(p: CelPen, t: number, wind: Wind): void {
  const { ctx } = p;
  const slant = -0.1 - wind.value * 0.3;
  for (const [count, speed, length, alpha] of [
    [60, 1.1, 16, 0.2],
    [34, 1.7, 30, 0.3],
  ]) {
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const fall = mod(t * speed * (0.9 + (i % 7) * 0.04) + i * 0.381, 1);
      const y = fall * (STAGE_HEIGHT + 60) - 40;
      const x = mod(i * 137.5 + fall * slant * STAGE_HEIGHT, STAGE_WIDTH + 80) - 40;
      ctx.moveTo(x, y);
      ctx.lineTo(x + slant * length, y + length);
    }
    ctx.strokeStyle = `rgba(190,214,224,${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // Rings on the flooded field.
  for (let i = 0; i < 12; i++) {
    const life = mod(t * 0.9 + i * 0.29, 1);
    const x = 400 + ((i * 97) % 540);
    const y = 400 + ((i * 53) % 120);
    p.oval(x, y, 3 + life * 16, (3 + life * 16) * 0.26, null, `rgba(190,214,224,${0.42 * (1 - life)})`, 1.2);
  }
}

function drawSmoke(p: CelPen, x: number, y: number, t: number, wind: Wind): void {
  for (let i = 0; i < 7; i++) {
    const life = mod(t * 0.13 + i / 7, 1);
    const size = 3 + life * 13;
    const drift = -life * life * (40 + wind.push(t, i) * 90);
    p.oval(x + drift, y - life * 66, size, size * 0.8, `rgba(196,206,208,${0.2 * Math.sin(Math.PI * life)})`);
  }
}

function drawFireflies(p: CelPen, t: number): void {
  for (let i = 0; i < 12; i++) {
    const x = 440 + ((i * 83) % 480) + Math.sin(t * 0.6 + i * 2) * 16;
    const y = 440 + ((i * 41) % 84) + Math.cos(t * 0.8 + i) * 10;
    const shine = Math.max(0, Math.sin(t * 1.5 + i * 1.7));
    p.oval(x, y, 6, 6, `rgba(222,238,150,${0.18 * shine})`);
    p.oval(x, y, 1.7, 1.7, `rgba(246,250,190,${shine})`);
  }
}

/** Brush lettering, lit from below like a sign at the fair. */
function drawLogo(p: CelPen, t: number): void {
  const [first, second] = LOGO_LINES;
  p.at(
    50,
    Math.sin(t * 0.9) * 2,
    () => {
      drawLogoLine(p, first, 98, 88);
      drawLogoLine(p, second, 178, 96);
    },
    -0.035,
  );
}

/** Long names shrink to fit the column above the menu. */
function drawLogoLine(p: CelPen, text: string, y: number, wanted: number): void {
  if (!text) return;
  const { ctx } = p;
  const size = wanted * Math.min(1, 392 / p.textWidth(text, wanted, 'display'));
  const gold = ctx.createLinearGradient(0, y - size * 0.75, 0, y + size * 0.1);
  gold.addColorStop(0, '#fff6dc');
  gold.addColorStop(0.5, CREAM);
  gold.addColorStop(1, AMBER);
  const options = { align: 'left', face: 'display' } as const;
  p.text(text, 3, y + size * 0.07, size, '#1c1526', { ...options, stroke: '#1c1526', strokeWidth: size * 0.2 });
  p.text(text, 0, y, size, gold, { ...options, stroke: LINE, strokeWidth: size * 0.15 });
}
