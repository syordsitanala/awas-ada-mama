import { FOOTSTEP } from '../../content/dialogue';
import { ROOM_TEXT } from '../../content/room';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { GameView } from '../../render/theme';
import { currentChannel, doorPose } from '../../render/view';
import type { Cast } from './characters/cat';
import { drawMom, momMoodFor } from './characters/mom';
import { paintClaws, paintWood } from './film';
import { AMBER, CREAM, INK } from './palette';
import { FilmPen } from './pen';
import { DARK, LIGHT, spot } from './soft';

const X = 88;
const Y = 100;
const W = 170;
const H = 302;
const FLOOR = Y + H;

/** Frame and hallway. Part of the room. */
export function paintDoorway(ctx: CanvasRenderingContext2D): void {
  const p = new FilmPen(ctx);
  spot(ctx, X + W / 2 + 8, Y + H / 2, W * 0.86, H * 0.68, DARK, 0.55);
  paintWood(ctx, [X - 14, Y - 14, W + 28, 15], '#d8a468', '#7c4a22', 31);
  paintWood(ctx, [X - 14, Y - 4, 15, H + 4], '#d8a468', '#7c4a22', 32, true);
  paintWood(ctx, [X + W - 1, Y - 4, 15, H + 4], '#c08a50', '#5c3315', 33, true);
  const light = ctx.createLinearGradient(0, Y, 0, FLOOR);
  light.addColorStop(0, '#b9561e');
  light.addColorStop(0.5, '#f0a045');
  light.addColorStop(1, '#ffd88c');
  p.rect(X, Y, W, H, light);
  p.glow(X + 54, Y + 66, 74, '#fff0c0', 0.9);
  for (const [dx, dy, r] of [
    [112, 40, 15],
    [140, 96, 11],
    [96, 128, 9],
    [30, 150, 13],
  ]) {
    p.bokeh(X + dx, Y + dy, r, '#ffe9b0', 0.4);
  }
}

export function paintLeaf(scale: number): Sprite {
  return paintSprite(W, H, scale, (ctx) => {
    ctx.translate(-X, -Y);
    const p = new FilmPen(ctx);
    paintWood(ctx, [X, Y, W, H], '#3f807c', '#28595b', 41, true);
    for (const [y, h] of [
      [Y + 18, 118],
      [Y + 158, 126],
    ]) {
      p.box(X + 20, y, W - 44, h, 3, 'rgba(6,26,30,.55)');
      paintWood(ctx, [X + 24, y + 4, W - 50, h - 7], '#366f6d', '#2f6766', y, true);
      p.line([X + 24, y + h - 3, X + W - 26, y + h - 3, X + W - 26, y + 4], 'rgba(190,232,220,.28)', 1.6);
    }
    spot(ctx, X + 30, Y + 40, 90, 150, LIGHT, 0.12);
    spot(ctx, X + W, Y + H, 90, 190, DARK, 0.34);
    paintClaws(ctx, X + 40, Y + 196, 62, 'rgba(214,190,150,.85)');
    paintClaws(ctx, X + 96, Y + 214, 46, 'rgba(214,190,150,.7)');
    // Knob.
    spot(ctx, X + W - 13, Y + 158, 13, 13, DARK, 0.6);
    const brass = ctx.createRadialGradient(X + W - 19, Y + 149, 1, X + W - 16, Y + 153, 9);
    brass.addColorStop(0, '#fff3c4');
    brass.addColorStop(0.4, '#e2ab45');
    brass.addColorStop(1, '#6d4412');
    p.oval(X + W - 16, Y + 153, 8.4, 8.4, brass);
    // Somebody is supposed to be studying in here.
    p.line([X + 78, Y + 34, X + 50, Y + 58], '#d9c39a', 1.6);
    p.line([X + 78, Y + 34, X + 108, Y + 58], '#d9c39a', 1.6);
    p.oval(X + 78, Y + 33, 2.6, 2.6, '#e8e2d0');
    p.at(
      X + 79,
      Y + 74,
      () => {
        p.box(-42, -15, 86, 34, 4, 'rgba(0,0,0,.35)');
        paintWood(ctx, [-44, -18, 88, 34], '#f3dcae', '#d3ab6c', 43);
        p.text(ROOM_TEXT.door, 0, 7, 23, '#a5301f', { face: 'display' });
      },
      -0.05,
    );
  });
}

/** The leaf, the feet behind it, and Mama when it opens. */
export function drawDoor(p: FilmPen, cast: Cast, leaf: Sprite, view: GameView, t: number): void {
  const { ctx } = p;
  const { open, shadow, furious, audible } = doorPose(view);
  const width = 1 - open * 0.82;
  if (open > 0) {
    // Light from the hallway falls into the room.
    const spill = ctx.createLinearGradient(X + W, 0, X + W + 190, 0);
    spill.addColorStop(0, `rgba(255,190,96,${0.34 * open})`);
    spill.addColorStop(1, 'rgba(255,190,96,0)');
    p.poly([X, FLOOR, X + W, FLOOR, X + W + 190, FLOOR + 76, X + 36, FLOOR + 76], spill);
  }
  if (open > 0 && !furious) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(X, Y, W, H);
    ctx.clip();
    p.at(196, FLOOR - 1, () => drawMom(p, cast, momMoodFor(currentChannel(view).id), t), 0, 0.88);
    ctx.restore();
  }
  ctx.drawImage(leaf, X, Y, W * width, H);
  if (open > 0) p.rect(X + W * width - 5, Y, 5, H, '#1a4042');
  drawGap(p, open, shadow, width);
  if (furious) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(X + W * width, Y - 95, 440, H + 110);
    ctx.clip();
    p.at(206, FLOOR + 2, () => drawMom(p, cast, 'furious', t), 0, 0.98);
    ctx.restore();
  }
  if (audible) drawFootstep(p, view.state.mom.time);
}

/** Two paws block the light under the door. */
function drawGap(p: FilmPen, open: number, shadow: number, width: number): void {
  const [y, w] = [FLOOR - 13, W * width];
  p.rect(X, y, w, 12, shadow > 0 ? '#ffe9a6' : '#ffd27a');
  p.rect(X, y, w, 2.4, INK);
  if (open > 0) return;
  p.ctx.globalCompositeOperation = 'lighter';
  const glow = p.ctx.createLinearGradient(0, FLOOR - 2, 0, FLOOR + 34);
  glow.addColorStop(0, 'rgba(255,196,96,.5)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  p.poly([X, FLOOR - 2, X + W, FLOOR - 2, X + W + 22, FLOOR + 34, X - 22, FLOOR + 34], glow);
  p.ctx.globalCompositeOperation = 'source-over';
  if (shadow <= 0.02) return;
  const foot = 14 + shadow * 17;
  p.ctx.globalAlpha = 0.55 + 0.45 * shadow;
  for (const side of [-1, 1]) {
    const x = X + W / 2 + side * (foot / 2 + 8);
    p.box(x - foot / 2, y + 1.4, foot, 11, 4.4, INK);
    p.poly(
      [x - foot / 2, y + 11, x + foot / 2, y + 11, x + foot / 2 + 5, y + 36, x - foot / 2 - 3, y + 36],
      'rgba(8,24,30,.5)',
    );
  }
  p.ctx.globalAlpha = 1;
}

/** The word lands left and right in turn, in time with her steps. */
function drawFootstep(p: FilmPen, time: number): void {
  const step = Math.floor(time / 0.26);
  const phase = (time % 0.26) / 0.26;
  const side = step % 2 ? 1 : -1;
  const color = side > 0 ? AMBER : CREAM;
  const [x, y] = [X + W / 2 + side * 42, FLOOR + 46 - phase * 7];
  p.at(x, y, () => p.shout(FOOTSTEP, 0, 0, 25, color), side * 0.13, 1 + 0.25 * (1 - phase));
}
