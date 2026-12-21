import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { formatNumber, HUD } from '../../content/ui';
import type { ToastKind } from '../../render/effects';
import { clamp, withAlpha } from '../../render/math';
import type { GameView } from '../../render/theme';
import { clock, comboView, currentChannel } from '../../render/view';
import { BLUE, CREAM, GROOVE, INK, MUTED, PINK, RED, WHITE, YELLOW } from './palette';
import type { ChibiPen } from './pen';

const CENTER = STAGE_WIDTH / 2;
const TOAST_COLORS: Record<ToastKind, string> = {
  nearMiss: YELLOW,
  hotScene: YELLOW,
  combo2: YELLOW,
  combo3: '#ff9ec4',
  praise: '#a6f0b0',
};

export function drawHud(p: ChibiPen, view: GameView, t: number): void {
  const { state } = view;
  drawHearts(p, state.hearts, t);
  drawClock(p, view, t);
  drawPanel(p, STAGE_WIDTH - 240, 12, 168, 42, 16);
  p.text(HUD.score, STAGE_WIDTH - 226, 39, 15, MUTED, { align: 'left' });
  p.text(formatNumber(state.score + state.nightScore), STAGE_WIDTH - 86, 41, 23, INK, { align: 'right' });
  drawMeter(p, 24, HUD.homework, state.homework, BLUE, t);
  drawMeter(p, STAGE_WIDTH - 264, HUD.fun, state.fun, '#ff7f9f', t);
  drawCombo(p, view, t);
  drawChannelSign(p, view);
  drawToast(p, view);
  drawBubble(p, view);
}

function drawPanel(p: ChibiPen, x: number, y: number, w: number, h: number, radius: number): void {
  p.box(x, y + 4, w, h, radius, 'rgba(59,36,64,.45)');
  p.box(x, y, w, h, radius, CREAM, INK, 3);
}

function drawHearts(p: ChibiPen, hearts: number, t: number): void {
  for (let i = 0; i < 3; i++) {
    const full = i < hearts;
    const size = full ? 14 + Math.sin(t * 3 + i) * 0.8 : 12;
    p.heart(36 + i * 37, 36, size, full ? '#ff5d7a' : 'rgba(59,36,64,.4)', INK, 3.2);
    if (full) p.oval(30 + i * 37, 30, 3.8, 2.7, 'rgba(255,255,255,.9)', null, 0, -0.5);
  }
}

function drawClock(p: ChibiPen, view: GameView, t: number): void {
  const { text, progress, late } = clock(view);
  drawPanel(p, CENTER - 78, 8, 156, 60, 20);
  p.text(text, CENTER, 35, 27, late && Math.sin(t * 9) > 0 ? RED : INK);
  p.box(CENTER - 58, 41, 116, 8, 4, GROOVE);
  if (progress > 0.03) p.box(CENTER - 58, 41, 116 * progress, 8, 4, late ? '#ff6b6b' : BLUE);
  p.text(HUD.night(view.state.night), CENTER, 62, 13, MUTED);
}

function drawMeter(p: ChibiPen, x: number, label: string, value: number, color: string, t: number): void {
  const w = 240;
  const y = STAGE_HEIGHT - 62;
  const barX = x + 62;
  const barW = w - 62 - 56;
  drawPanel(p, x, y, w, 44, 16);
  p.text(label, x + 14, y + 28, 17, INK, { align: 'left' });
  p.box(barX, y + 14, barW, 16, 8, GROOVE);
  if (value > 1) {
    const filled = Math.max(16, barW * clamp(value / 100, 0, 1));
    p.box(barX, y + 14, filled, 16, 8, color);
    p.box(barX + 5, y + 17, Math.max(0, filled - 10), 4, 2, 'rgba(255,255,255,.6)');
  }
  p.box(barX, y + 14, barW, 16, 8, null, INK, 2.6);
  if (value >= 100) {
    p.sparkle(barX + barW, y + 12, 11 + 3 * Math.sin(t * 8), YELLOW);
    p.sparkle(barX + 6, y + 32, 8 + 3 * Math.sin(t * 8 + 2), YELLOW);
  }
  p.text(`${Math.round(value)}%`, x + w - 10, y + 28, 16, INK, { align: 'right' });
}

function drawCombo(p: ChibiPen, view: GameView, t: number): void {
  const { total, progress, hotSeconds } = comboView(view);
  const { multiplier, hotScene } = view.state;
  const x = STAGE_WIDTH - 264;
  const y = STAGE_HEIGHT - 116;
  const w = 240;
  const h = 46;
  const color = { 1: BLUE, 2: '#ffb43a', 3: PINK }[multiplier];

  drawPanel(p, x, y, w, h, 16);
  if (hotScene.on) p.box(x, y, w, h, 16, `rgba(255,210,63,${0.5 + 0.25 * Math.sin(t * 10)})`, INK, 3);
  p.text(
    hotScene.on ? HUD.hotNow(hotSeconds) : HUD.hotIn(hotSeconds),
    x + 14,
    y + 21,
    15,
    hotScene.on ? '#c2263f' : INK,
    {
      align: 'left',
      maxWidth: 168,
    },
  );
  p.box(x + 14, y + 28, w - 82, 9, 4.5, GROOVE);
  if (progress > 0.04) p.box(x + 14, y + 28, (w - 82) * progress, 9, 4.5, color);
  p.box(x + 14, y + 28, w - 82, 9, 4.5, null, INK, 2);
  p.text(`x${total}`, x + w - 14, y + 33, total > 2 ? 30 : 25, total > 1 ? RED : INK, { align: 'right' });
}

function drawChannelSign(p: ChibiPen, view: GameView): void {
  const channel = currentChannel(view);
  const flash = view.effects.channelFlash;
  const y = STAGE_HEIGHT - 66;
  drawPanel(p, CENTER - 156, y, 312, 50, 22);
  if (flash > 0) p.box(CENTER - 156, y, 312, 50, 22, withAlpha(channel.tint, flash * 0.6), INK, 3);
  p.oval(CENTER - 126, y + 25, 17, 17, channel.tint, INK, 3);
  p.text(String(view.state.channel + 1), CENTER - 126, y + 32, 21, WHITE, { stroke: INK, strokeWidth: 5 });
  p.text(channel.name, CENTER + 18, y + 27, 21, INK, { maxWidth: 232 });
  for (let i = 0; i < view.lineup.length; i++) {
    const on = i === view.state.channel;
    const size = on ? 5.4 : 3.6;
    p.oval(CENTER + 18 + (i - 2) * 17, y + 40, size, size, on ? PINK : '#d3bfa9', on ? INK : null, 2);
  }
}

function drawToast(p: ChibiPen, { effects: { toast } }: GameView): void {
  if (!toast) return;
  const alpha = clamp(toast.left * 2.4, 0, 1);
  p.ctx.save();
  p.ctx.globalAlpha = alpha;
  p.at(CENTER, 116 - (1 - alpha) * 16, () => p.shout(toast.text, 0, 0, 31, TOAST_COLORS[toast.kind], 11), -0.03);
  p.ctx.restore();
}

/** What Mama says, next to the door. */
function drawBubble(p: ChibiPen, { effects: { bubble } }: GameView): void {
  if (!bubble) return;
  p.ctx.save();
  p.ctx.globalAlpha = clamp(bubble.left * 3, 0, 1);
  const w = p.textWidth(bubble.text, 19) + 36;
  p.poly([288, 154, 258, 208, 320, 154], WHITE, INK, 3);
  p.box(272, 118, w, 44, 18, WHITE, INK, 3);
  p.poly([291, 152, 264, 199, 315, 152], WHITE);
  p.text(bubble.text, 272 + w / 2, 147, 19, INK);
  p.ctx.restore();
}
