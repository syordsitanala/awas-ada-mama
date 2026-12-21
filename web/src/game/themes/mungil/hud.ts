import { formatNumber, HUD } from '../../content/ui';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import type { ToastKind } from '../../render/effects';
import { clamp, withAlpha } from '../../render/math';
import type { GameView } from '../../render/theme';
import { clock, comboView, currentChannel } from '../../render/view';
import { APRICOT, BLUE, BUTTER, EYE, GROOVE, LILAC, LINE, MINT, MUTED, PAPER, PINK, RED, ROSE, WHITE } from './palette';
import type { SketchPen } from './pen';

const CENTER = STAGE_WIDTH / 2;
const TOAST_COLORS: Record<ToastKind, string> = {
  nearMiss: '#f0963f',
  hotScene: ROSE,
  combo2: '#6fa8dc',
  combo3: ROSE,
  praise: '#5fb086',
};

/** Slips of paper, held by tape. */
export function drawHud(p: SketchPen, view: GameView, t: number): void {
  const { state } = view;
  p.steady(() => {
    drawHearts(p, state.hearts, t);
    drawClock(p, view, t);
    drawSlip(p, STAGE_WIDTH - 240, 12, 168, 42, MINT);
    p.text(HUD.score, STAGE_WIDTH - 226, 39, 15, MUTED, { align: 'left' });
    p.text(formatNumber(state.score + state.nightScore), STAGE_WIDTH - 86, 41, 23, LINE, { align: 'right' });
    drawMeter(p, 24, HUD.homework, state.homework, BLUE);
    drawMeter(p, STAGE_WIDTH - 264, HUD.fun, state.fun, '#f58da3');
    drawCombo(p, view, t);
    drawChannelSign(p, view);
  });
  drawToast(p, view);
  drawBubble(p, view);
}

function drawSlip(p: SketchPen, x: number, y: number, w: number, h: number, tape: string): void {
  p.tile(x + 2, y + 4, w, h, 13, 'rgba(141,112,118,.34)', null);
  p.tile(x, y, w, h, 13, PAPER, LINE, 2.4);
  p.at(x + 26, y, () => p.rect(-14, -5, 28, 10, withAlpha(tape, 0.9)), -0.08);
}

/** Heart-shaped biscuits. A lost one goes pale and falls asleep. */
function drawHearts(p: SketchPen, hearts: number, t: number): void {
  for (let i = 0; i < 3; i++) {
    const [x, y, alive] = [36 + i * 37, 35, i < hearts];
    p.heart(
      x,
      y,
      alive ? 15 + Math.sin(t * 3 + i) * 0.7 : 13,
      alive ? '#f77d93' : '#f2e4da',
      alive ? LINE : '#b39b97',
      2.5,
    );
    for (const side of [-1, 1]) {
      if (alive) p.oval(x + side * 4.6, y - 1, 1.6, 2, EYE);
      else p.line([x + side * 4.6 - 2, y - 0.4, x + side * 4.6 + 2, y - 0.4], '#b39b97', 1.6);
    }
    if (!alive) continue;
    p.arc(x, y + 1, 2.4, 0.2 * Math.PI, 0.8 * Math.PI, EYE, 1.5);
    p.oval(x - 7, y - 7, 3.2, 2, 'rgba(255,255,255,.85)', null, 0, -0.6);
  }
}

/** A snail crawls towards 21:00. */
function drawClock(p: SketchPen, view: GameView, t: number): void {
  const { text, progress, late } = clock(view);
  drawSlip(p, CENTER - 78, 8, 156, 60, PINK);
  p.text(text, CENTER - 66, 38, 27, late && Math.sin(t * 9) > 0 ? RED : LINE, { align: 'left' });
  p.text(HUD.night(view.state.night), CENTER + 67, 37, 14, MUTED, { align: 'right', maxWidth: 58 });
  const [from, length] = [CENTER - 62, 124];
  const x = from + 8 + (length - 16) * progress;
  p.line([from, 58, from + length, 58], GROOVE, 7);
  p.line([from, 58, x, 58], late ? '#f58da3' : '#a7d5ee', 7);
  p.at(x, 58, () => drawSnail(p, late), 0, 1 + 0.07 * Math.sin(t * 4), 1);
}

function drawSnail(p: SketchPen, hurry: boolean): void {
  p.line([8, -7, 9, -13], LINE, 1.7);
  p.line([11, -6, 14, -11], LINE, 1.7);
  p.blob([-13, 1, 0, 1.5, 11, 1, 13, -5, 9, -8, 5, -4, -6, -4], '#ffe3bd', LINE, 1.8);
  p.round(-2, -7.4, 7, 6.6, hurry ? ROSE : LILAC, LINE, 1.9);
  p.arc(-2, -7, 3, 0.4, 4.6, LINE, 1.4);
  p.oval(9.4, -4, 1, 1.3, EYE);
}

function drawMeter(p: SketchPen, x: number, label: string, value: number, color: string): void {
  const y = STAGE_HEIGHT - 62;
  const [barX, barW] = [x + 62, 122];
  drawSlip(p, x, y, 240, 44, value >= 100 ? BUTTER : LILAC);
  p.text(label, x + 14, y + 28, 17, LINE, { align: 'left' });
  p.box(barX, y + 14, barW, 16, 8, GROOVE);
  if (value > 1) {
    const filled = Math.max(16, barW * clamp(value / 100, 0, 1));
    p.box(barX, y + 14, filled, 16, 8, color);
    // Coloured in with a crayon.
    for (let dx = 9; dx < filled - 5; dx += 8) {
      p.line([barX + dx - 2.6, y + 26, barX + dx + 2.6, y + 18], 'rgba(255,255,255,.5)', 2.2);
    }
  }
  p.box(barX, y + 14, barW, 16, 8, null, LINE, 2.2);
  if (value >= 100) p.star(barX + 3, y + 14, 9, BUTTER, LINE, 1.8);
  p.text(`${Math.round(value)}%`, x + 230, y + 28, 16, LINE, { align: 'right' });
}

function drawCombo(p: SketchPen, view: GameView, t: number): void {
  const { total, progress, hotSeconds } = comboView(view);
  const { multiplier, hotScene } = view.state;
  const [x, y, w, h] = [STAGE_WIDTH - 264, STAGE_HEIGHT - 116, 240, 46];
  const color = { 1: '#a7d5ee', 2: '#ffc266', 3: '#f58da3' }[multiplier];
  drawSlip(p, x, y, w, h, APRICOT);
  if (hotScene.on) p.tile(x, y, w, h, 13, `rgba(255,216,110,${0.6 + 0.3 * Math.sin(t * 10)})`, LINE, 2.4);
  const label = hotScene.on ? HUD.hotNow(hotSeconds) : HUD.hotIn(hotSeconds);
  p.text(label, x + 14, y + 21, 14.5, hotScene.on ? '#b8324c' : LINE, { align: 'left', maxWidth: 170 });
  p.box(x + 14, y + 28, w - 82, 9, 4.5, GROOVE);
  if (progress > 0.04) p.box(x + 14, y + 28, (w - 82) * progress, 9, 4.5, color);
  p.box(x + 14, y + 28, w - 82, 9, 4.5, null, LINE, 1.8);
  p.text(`x${total}`, x + w - 14, y + 34, total > 2 ? 30 : 25, total > 1 ? RED : LINE, { align: 'right' });
}

function drawChannelSign(p: SketchPen, view: GameView): void {
  const { name, tint } = currentChannel(view);
  const y = STAGE_HEIGHT - 66;
  const flash = view.effects.channelFlash;
  drawSlip(p, CENTER - 156, y, 312, 50, tint);
  if (flash > 0) p.tile(CENTER - 156, y, 312, 50, 13, withAlpha(tint, flash * 0.6), LINE, 2.4);
  p.round(CENTER - 126, y + 26, 17, 16.5, tint, LINE, 2.4);
  p.text(String(view.state.channel + 1), CENTER - 126, y + 33, 21, WHITE, { stroke: LINE, strokeWidth: 4.6 });
  p.text(name, CENTER + 18, y + 27, 21, LINE, { maxWidth: 232 });
  for (let i = 0; i < view.lineup.length; i++) {
    const on = i === view.state.channel;
    p.oval(
      CENTER + 18 + (i - 2) * 17,
      y + 40,
      on ? 5 : 3.4,
      on ? 5 : 3.4,
      on ? ROSE : '#dcc9bf',
      on ? LINE : null,
      1.8,
    );
  }
}

function drawToast(p: SketchPen, { effects: { toast } }: GameView): void {
  if (!toast) return;
  const alpha = clamp(toast.left * 2.4, 0, 1);
  p.ctx.globalAlpha = alpha;
  p.at(CENTER, 116 - (1 - alpha) * 16, () => p.shout(toast.text, 0, 0, 32, TOAST_COLORS[toast.kind]), -0.03);
  p.ctx.globalAlpha = 1;
}

/** What Mama says, next to the door. */
function drawBubble(p: SketchPen, { effects: { bubble } }: GameView): void {
  if (!bubble) return;
  const size = 19;
  const w = p.textWidth(bubble.text, size) + size * 1.7;
  p.ctx.globalAlpha = clamp(bubble.left * 3, 0, 1);
  p.speech(bubble.text, 272 + w / 2, 152, size, 262, 212, 420);
  p.ctx.globalAlpha = 1;
}
