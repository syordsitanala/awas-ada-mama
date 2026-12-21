import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { formatNumber, HUD } from '../../content/ui';
import type { ToastKind } from '../../render/effects';
import { clamp, withAlpha } from '../../render/math';
import type { Sprite } from '../../render/sprite';
import type { GameView } from '../../render/theme';
import { clock, comboView, currentChannel } from '../../render/view';
import type { Wind } from './motion';
import { AMBER, CREAM, LINE, PAPER, RED } from './palette';
import type { CelPen } from './pen';
import { drawSign, LANTERN, WHEEL_MARK, type Signs } from './signs';

const CENTER = STAGE_WIDTH / 2;
const FAINT = '#d3b68c';
const GROOVE = '#2a1b1d';
const RIVER = '#7fb9ae';
const TOAST_COLORS: Record<ToastKind, string> = {
  nearMiss: '#ffd98a',
  hotScene: '#ffd98a',
  combo2: '#ffd98a',
  combo3: '#ffb27a',
  praise: '#cfe39a',
};

/** Boards and lanterns borrowed from the fair. Everything sits where the other themes have it. */
export function drawHud(p: CelPen, signs: Signs, view: GameView, t: number, wind: Wind): void {
  const { state } = view;
  drawLanterns(p, signs, state.hearts, t, wind);
  drawClock(p, signs, view, t);
  drawSign(p, signs.score, STAGE_WIDTH - 240, 12, 168, 42);
  p.text(HUD.score, STAGE_WIDTH - 226, 39, 14, FAINT, { align: 'left' });
  p.text(formatNumber(state.score + state.nightScore), STAGE_WIDTH - 86, 41, 22, CREAM, { align: 'right' });
  drawMeter(p, signs.meter, 24, HUD.homework, state.homework, RIVER, t);
  drawMeter(p, signs.meter, STAGE_WIDTH - 264, HUD.fun, state.fun, AMBER, t);
  drawCombo(p, signs, view, t);
  drawChannelSign(p, signs, view);
  drawToast(p, view);
  drawBubble(p, view);
}

/** Lives. A lantern goes dark for every time she caught the kid. */
function drawLanterns(p: CelPen, signs: Signs, hearts: number, t: number, wind: Wind): void {
  p.curve([-4, 4, 73, 20, 154, -4], '#2a1a1b', 2);
  for (let i = 0; i < 3; i++) {
    const lit = i < hearts;
    const swing = wind.push(t, i * 0.9) * 0.24 + Math.sin(t * 1.4 + i) * 0.03;
    const y = [8, 11, 8][i];
    p.at(
      36 + i * 37,
      y,
      () => p.ctx.drawImage(lit ? signs.lantern : signs.darkLantern, -LANTERN.w / 2, -2, LANTERN.w, LANTERN.h),
      swing,
    );
  }
}

/** A tiny wheel travels along the bar, just like the big one in the window. */
function drawClock(p: CelPen, signs: Signs, view: GameView, t: number): void {
  const { text, progress, late } = clock(view);
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  for (const x of [-52, 52]) p.line([CENTER + x, -2, CENTER + x, 12], '#2a1a1b', 2.4);
  drawSign(p, signs.clock, CENTER - 78, 8, 156, 60);
  if (late) p.box(CENTER - 72, 14, 144, 48, 6, withAlpha(RED, 0.5 + 0.5 * pulse));
  p.text(text, CENTER, 33, 24, late ? '#fff3d8' : CREAM);
  drawBar(p, CENTER - 58, 39.5, 116, 6, progress, late ? '#ffb27a' : AMBER);
  p.at(
    CENTER - 58 + 116 * progress,
    42.5,
    () => p.ctx.drawImage(signs.wheel, -WHEEL_MARK / 2, -WHEEL_MARK / 2, WHEEL_MARK, WHEEL_MARK),
    t * 0.6,
  );
  p.text(HUD.night(view.state.night), CENTER, 60, 11.5, late ? '#ffe2c4' : FAINT);
}

function drawBar(p: CelPen, x: number, y: number, w: number, h: number, value: number, color: string): void {
  p.box(x, y, w, h, h / 2, GROOVE, '#1a1014', 1.6);
  const filled = w * clamp(value, 0, 1);
  if (filled < h * 0.6) return;
  p.box(x, y, Math.max(h, filled), h, h / 2, color);
  p.box(x + h * 0.4, y + h * 0.18, Math.max(0, filled - h * 0.8), h * 0.26, h * 0.13, 'rgba(255,250,228,.55)');
}

function drawMeter(p: CelPen, sign: Sprite, x: number, label: string, value: number, color: string, t: number): void {
  const w = 240;
  const y = STAGE_HEIGHT - 62;
  const barX = x + 62;
  const barW = w - 62 - 56;
  drawSign(p, sign, x, y, w, 44);
  p.text(label, x + 14, y + 28, 16.5, CREAM, { align: 'left' });
  drawBar(p, barX, y + 14, barW, 16, value / 100, color);
  if (value >= 100) {
    p.star(barX + barW, y + 12, 11 + 3 * Math.sin(t * 8), '#fff3cf', null, 0, 0, 4, 0.3);
    p.star(barX + 6, y + 32, 8 + 3 * Math.sin(t * 8 + 2), '#fff3cf', null, 0, 0, 4, 0.3);
  }
  p.text(`${Math.round(value)}%`, x + w - 11, y + 28, 15, CREAM, { align: 'right' });
}

function drawCombo(p: CelPen, signs: Signs, view: GameView, t: number): void {
  const { total, progress, hotSeconds } = comboView(view);
  const { multiplier, hotScene } = view.state;
  const x = STAGE_WIDTH - 264;
  const y = STAGE_HEIGHT - 116;
  const w = 240;
  const h = 46;
  drawSign(p, signs.combo, x, y, w, h);
  if (hotScene.on) p.box(x + 4, y + 4, w - 8, h - 8, 6, withAlpha(AMBER, 0.78 + 0.2 * Math.sin(t * 10)));
  p.text(
    hotScene.on ? HUD.hotNow(hotSeconds) : HUD.hotIn(hotSeconds),
    x + 14,
    y + 20,
    14,
    hotScene.on ? '#5a1f1c' : CREAM,
    { align: 'left', maxWidth: 166 },
  );
  drawBar(
    p,
    x + 14,
    y + 28,
    w - 82,
    8,
    progress,
    { 1: RIVER, 2: hotScene.on ? '#c9402f' : AMBER, 3: '#e0563c' }[multiplier],
  );
  const hot = total > 1;
  p.text(`x${total}`, x + w - 14, y + 34, total > 2 ? 33 : 27, hot ? '#fff0cc' : FAINT, {
    align: 'right',
    face: 'display',
    stroke: hot ? RED : '#2a1a1b',
    strokeWidth: hot ? 6 : 4,
  });
}

function drawChannelSign(p: CelPen, signs: Signs, view: GameView): void {
  const channel = currentChannel(view);
  const flash = view.effects.channelFlash;
  const y = STAGE_HEIGHT - 66;
  drawSign(p, signs.channel, CENTER - 156, y, 312, 50);
  if (flash > 0) p.box(CENTER - 152, y + 4, 304, 42, 6, withAlpha(channel.tint, flash * 0.7));
  p.oval(CENTER - 126, y + 25, 17, 17, channel.tint, '#2a1a1b', 2.4);
  p.arc(CENTER - 126, y + 25, 13, Math.PI * 1.1, Math.PI * 1.6, 'rgba(255,250,228,.6)', 2.4);
  p.text(String(view.state.channel + 1), CENTER - 126, y + 32, 20, PAPER, { stroke: LINE, strokeWidth: 5 });
  p.text(channel.name, CENTER + 18, y + 26, 20, CREAM, { maxWidth: 232 });
  for (let i = 0; i < view.lineup.length; i++) {
    const x = CENTER + 18 + (i - 2) * 17;
    const on = i === view.state.channel;
    if (on) p.oval(x, y + 38, 8, 8, 'rgba(255,196,96,.4)');
    p.oval(x, y + 38, on ? 4.6 : 3, on ? 4.6 : 3, on ? '#ffe2a0' : '#8f7056', on ? '#a8642c' : null, 1.4);
  }
}

function drawToast(p: CelPen, { effects: { toast } }: GameView): void {
  if (!toast) return;
  const alpha = clamp(toast.left * 2.4, 0, 1);
  p.ctx.save();
  p.ctx.globalAlpha = alpha;
  p.at(
    CENTER,
    118 - (1 - alpha) * 16,
    () =>
      p.text(toast.text, 0, 0, 33, TOAST_COLORS[toast.kind], { face: 'display', stroke: '#3a2019', strokeWidth: 10 }),
    -0.03,
  );
  p.ctx.restore();
}

/** What Mama says, next to the door and clear of the toast above it. */
function drawBubble(p: CelPen, { effects: { bubble } }: GameView): void {
  if (!bubble) return;
  p.ctx.save();
  p.ctx.globalAlpha = clamp(bubble.left * 3, 0, 1);
  const w = p.textWidth(bubble.text, 18) + 36;
  p.poly([290, 184, 258, 216, 318, 184], PAPER, LINE, 2.2);
  p.box(276, 146, w, 44, 16, PAPER, LINE, 2.2);
  p.poly([293, 182, 263, 212, 314, 182], PAPER);
  p.text(bubble.text, 276 + w / 2, 174.5, 18, LINE);
  p.ctx.restore();
}
