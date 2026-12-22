import { formatNumber, HUD } from '../../content/ui';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import type { ToastKind } from '../../render/effects';
import { clamp, withAlpha } from '../../render/math';
import type { GameView } from '../../render/theme';
import { clock, comboView, currentChannel } from '../../render/view';
import { paintPaw } from './film';
import { AMBER, CREAM, INK, MUTED, RED, SKY } from './palette';
import type { FilmPen } from './pen';
import { drawFurBar } from './props';

const CENTER = STAGE_WIDTH / 2;
const TROUGH = 'rgba(0,0,0,.5)';
const TOAST_COLORS: Record<ToastKind, string> = {
  nearMiss: '#ffd34d',
  hotScene: '#ff7a5c',
  combo2: '#7fd0ff',
  combo3: '#ff7a5c',
  praise: '#8fe0a8',
};

/** Dark glass, so that the film stays the bright part of the picture. */
export function drawHud(p: FilmPen, view: GameView, t: number): void {
  const { state } = view;
  drawTags(p, state.hearts, t);
  drawClock(p, view, t);
  drawPanel(p, STAGE_WIDTH - 240, 12, 168, 42);
  p.text(HUD.score, STAGE_WIDTH - 226, 39, 14.5, MUTED, { align: 'left' });
  p.text(formatNumber(state.score + state.nightScore), STAGE_WIDTH - 86, 41, 22, CREAM, { align: 'right' });
  drawMeter(p, 24, HUD.homework, state.homework, drawPencilBar);
  drawMeter(p, STAGE_WIDTH - 264, HUD.fun, state.fun, (_, x, y, length) => drawFurBar(p, x, y, length, 16));
  drawCombo(p, view, t);
  drawChannelSign(p, view);
  drawToast(p, view);
  drawBubble(p, view);
}

function drawPanel(p: FilmPen, x: number, y: number, w: number, h: number, edge = 'rgba(167,208,192,.34)'): void {
  p.box(x, y, w, h, 9, 'rgba(8,27,33,.84)', edge, 1.6);
}

/** Heart-shaped tags for a collar. A lost one hangs there empty. */
function drawTags(p: FilmPen, hearts: number, t: number): void {
  p.line([18, 15, 128, 15], '#5e1712', 7);
  p.line([18, 14, 128, 14], '#c3392b', 4.4);
  for (let i = 0; i < 3; i++) {
    const alive = i < hearts;
    p.at(
      36 + i * 37,
      16,
      () => {
        p.oval(0, 4, 4, 4, null, alive ? '#ffe39a' : '#7f979a', 2.2);
        p.heart(0, 25, 17, alive ? '#ffd98a' : 'rgba(8,27,33,.7)', alive ? '#8a5410' : '#7f979a', 1.6);
        if (!alive) return;
        p.heart(0, 24.6, 13.2, RED);
        p.oval(-6.2, 17.6, 3.7, 2.4, 'rgba(255,255,255,.75)', null, 0, -0.5);
      },
      Math.sin(t * 2.2 + i * 0.9) * (alive ? 0.09 : 0.03),
    );
  }
}

/** The paw pushes the glass here too. */
function drawClock(p: FilmPen, view: GameView, t: number): void {
  const { text, progress, late } = clock(view);
  drawPanel(p, CENTER - 78, 8, 156, 60, late ? 'rgba(255,90,70,.8)' : undefined);
  p.text(text, CENTER - 66, 36, 26, late && Math.sin(t * 9) > 0 ? '#ff8a70' : CREAM, { align: 'left' });
  p.text(HUD.night(view.state.night), CENTER + 66, 34, 13.5, MUTED, { align: 'right', maxWidth: 58 });
  const [from, length] = [CENTER - 66, 132];
  const x = from + 14 + (length - 24) * progress;
  p.rect(from, 61, length, 2.6, '#a7d0c0');
  drawFurBar(p, from, 55, x - from, 10);
  p.at(
    x + 9,
    61,
    () => {
      p.poly([-9, -14, 1, -14, 0, 0, -8, 0], '#e8842c');
      p.poly([-9, -14, 1, -14, 0.8, -10.6, -8.8, -10.6], 'rgba(235,250,245,.85)');
    },
    late ? 0.12 + 0.1 * Math.sin(t * 14) : 0,
  );
}

type Bar = (p: FilmPen, x: number, y: number, length: number) => void;

function drawMeter(p: FilmPen, x: number, label: string, value: number, bar: Bar): void {
  const y = STAGE_HEIGHT - 62;
  const [barX, barW] = [x + 62, 120];
  drawPanel(p, x, y, 240, 44, value >= 100 ? AMBER : undefined);
  p.text(label, x + 14, y + 28, 16, CREAM, { align: 'left' });
  p.box(barX - 2, y + 12, barW + 4, 20, 10, TROUGH);
  if (value > 1) bar(p, barX, y + 22, Math.max(16, barW * clamp(value / 100, 0, 1)));
  p.text(`${Math.round(value)}%`, x + 230, y + 28, 15.5, value >= 100 ? AMBER : CREAM, { align: 'right' });
}

/** A pencil that gets longer. If only. */
function drawPencilBar(p: FilmPen, x: number, y: number, length: number): void {
  const tip = x + length;
  p.box(x, y - 7, Math.min(10, length * 0.5), 14, 5, '#f29a9a');
  if (length < 26) {
    p.box(x, y - 7, length, 14, 5, '#f29a9a');
    return;
  }
  p.rect(x + 7, y - 7, 4, 14, '#c9d2d2');
  p.rect(x + 11, y - 7, length - 21, 14, '#ffc23a');
  p.rect(x + 11, y - 7, length - 21, 4, '#ffe08a');
  p.rect(x + 11, y + 3, length - 21, 4, '#d18a14');
  p.poly([tip - 10, y - 7, tip, y, tip - 10, y + 7], '#f6dcb0');
  p.poly([tip - 3.6, y - 2.6, tip, y, tip - 3.6, y + 2.6], '#26282c');
}

function drawCombo(p: FilmPen, view: GameView, t: number): void {
  const { total, progress, hotSeconds } = comboView(view);
  const { multiplier, hotScene } = view.state;
  const [x, y, w, h] = [STAGE_WIDTH - 264, STAGE_HEIGHT - 116, 240, 46];
  drawPanel(p, x, y, w, h, hotScene.on ? AMBER : undefined);
  if (hotScene.on) p.box(x, y, w, h, 9, `rgba(224,57,44,${0.42 + 0.26 * Math.sin(t * 10)})`);
  const label = hotScene.on ? HUD.hotNow(hotSeconds) : HUD.hotIn(hotSeconds);
  p.text(label, x + 14, y + 20, 13.5, hotScene.on ? '#ffe9a8' : CREAM, { align: 'left', maxWidth: 132 });
  p.box(x + 14, y + 29, w - 106, 7, 3.5, TROUGH);
  const color = { 1: SKY, 2: AMBER, 3: '#ff6a50' }[multiplier];
  if (progress > 0.03) p.box(x + 14, y + 29, Math.max(7, (w - 106) * progress), 7, 3.5, color);
  drawEye(p, x + 173, y + 23, multiplier);
  const size = total > 2 ? 29 : 25;
  p.text(`x${total}`, x + w - 12, y + 33, size, total > 1 ? AMBER : CREAM, { align: 'right' });
}

/** The more fun, the bigger the pupil. */
function drawEye(p: FilmPen, x: number, y: number, multiplier: 1 | 2 | 3): void {
  const { ctx } = p;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 2);
  ctx.bezierCurveTo(x - 9, y - 15, x + 9, y - 15, x + 17, y - 2);
  ctx.bezierCurveTo(x + 9, y + 14, x - 9, y + 14, x - 17, y + 2);
  p.paint('#f0ab2c', '#050f12', 3);
  ctx.clip();
  p.oval(x, y, { 1: 1.9, 2: 5.4, 3: 10.4 }[multiplier], 10.6, '#0b0705');
  p.oval(x - 4, y - 4, 2.6, 3, 'rgba(255,255,255,.92)');
  ctx.restore();
}

function drawChannelSign(p: FilmPen, view: GameView): void {
  const { name, tint } = currentChannel(view);
  const y = STAGE_HEIGHT - 66;
  const flash = view.effects.channelFlash;
  drawPanel(p, CENTER - 156, y, 312, 50, tint);
  if (flash > 0) p.box(CENTER - 156, y, 312, 50, 9, withAlpha(tint, flash * 0.55));
  p.box(CENTER - 146, y + 8, 38, 34, 7, tint);
  p.text(String(view.state.channel + 1), CENTER - 127, y + 34, 25, INK);
  p.text(name, CENTER + 22, y + 26, 20, CREAM, { maxWidth: 236 });
  for (let i = 0; i < view.lineup.length; i++) {
    const on = i === view.state.channel;
    paintPaw(p.ctx, CENTER + 22 + (i - 2) * 19, y + 39, on ? 7 : 4.6, on ? AMBER : 'rgba(167,208,192,.5)');
  }
}

function drawToast(p: FilmPen, { effects: { toast } }: GameView): void {
  if (!toast) return;
  const alpha = clamp(toast.left * 2.4, 0, 1);
  p.ctx.globalAlpha = alpha;
  p.at(CENTER, 116 - (1 - alpha) * 16, () => p.shout(toast.text, 0, 0, 30, TOAST_COLORS[toast.kind]), -0.03);
  p.ctx.globalAlpha = 1;
}

/** What Mama says, as a subtitle next to the door. */
function drawBubble(p: FilmPen, { effects: { bubble } }: GameView): void {
  if (!bubble) return;
  const size = 21;
  const w = Math.min(420, p.textWidth(bubble.text, size));
  p.ctx.globalAlpha = clamp(bubble.left * 3, 0, 1);
  p.subtitle(bubble.text, 284 + w / 2, 156, size, 420);
  p.ctx.globalAlpha = 1;
}
