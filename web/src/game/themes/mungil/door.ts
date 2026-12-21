import { FOOTSTEP } from '../../content/dialogue';
import { ROOM_TEXT } from '../../content/room';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { GameView } from '../../render/theme';
import { currentChannel, doorPose } from '../../render/view';
import { drawMom, momMoodFor } from './characters/mom';
import { BUTTER, LINE, MINT, PAPER, ROSE, WHITE } from './palette';
import { SketchPen } from './pen';
import { Watercolor } from './wash';

const X = 90;
const Y = 102;
const W = 168;
const H = 300;
/** Room for the outline around the leaf. */
const EDGE = 4;

/** Round on top, as doors in a burrow are. */
function arch(c: CanvasRenderingContext2D, grow = 0): void {
  const [left, right, top, bottom] = [X - grow, X + W + grow, Y - grow, Y + H];
  const middle = (left + right) / 2;
  c.moveTo(left, bottom);
  c.lineTo(left, top + 84);
  c.bezierCurveTo(left, top + 30, middle - 44, top, middle, top);
  c.bezierCurveTo(middle + 44, top, right, top + 30, right, top + 84);
  c.lineTo(right, bottom);
  c.closePath();
}

/** Frame and hallway. Part of the room. */
export function paintDoorway(p: SketchPen, w: Watercolor): void {
  const box = [X - 15, Y - 15, W + 30, H + 15] as const;
  w.wash((c) => arch(c, 15), '#e9c39a', '#b98458', box);
  p.path((c) => arch(c, 15), null, LINE, 2.7);
  for (const [x, y, turn] of [
    [82, 170, 0.2],
    [82, 262, -0.1],
    [266, 226, 0.1],
    [266, 330, -0.2],
  ]) {
    p.at(x, y, () => p.sketch([-3, -8, 2, 0, -2, 8], '#b98458', 1.8), turn);
  }
  const light = p.ctx.createLinearGradient(0, Y, 0, Y + H);
  light.addColorStop(0, '#fff3c9');
  light.addColorStop(1, '#ffd49e');
  p.path((c) => arch(c), light, LINE, 2.6);
}

export function paintLeaf(scale: number): Sprite {
  return paintSprite(W + EDGE * 2, H + EDGE * 2, scale, (ctx) => {
    ctx.translate(EDGE - X, EDGE - Y);
    const p = new SketchPen(ctx);
    const w = new Watercolor(ctx, 23);
    w.wash((c) => arch(c), MINT, '#6fb490', [X, Y, W, H]);
    ctx.save();
    ctx.beginPath();
    arch(ctx);
    ctx.clip();
    w.crayon([X, Y, W, H], '#6fb490', 60, 70, Math.PI / 2, 0.3);
    for (const x of [132, 174, 216]) p.sketch([x, Y, x + 1.5, 220, x - 1, Y + H], '#6aa588', 2);
    ctx.restore();
    p.path((c) => arch(c), null, LINE, 2.7);
    for (const y of [186, 338]) {
      p.blob([X + 2, y - 7, X + 40, y - 4, X + 46, y, X + 40, y + 4, X + 2, y + 7], '#e9c39a', LINE, 2.2);
    }
    p.round(236, 268, 8.6, 8.6, BUTTER, LINE, 2.5);
    p.oval(233.6, 265, 2.4, 2, WHITE);
    p.line([174, 148, 148, 172], LINE, 2);
    p.line([174, 148, 200, 172], LINE, 2);
    p.puff(
      [
        [150, 190, 17],
        [174, 182, 20],
        [198, 190, 17],
        [174, 197, 18],
      ],
      PAPER,
    );
    p.text(ROOM_TEXT.door, 174, 196, 20, '#c93f58', { face: 'display' });
  });
}

/** The leaf, the feet behind it, and Mama when it opens. */
export function drawDoor(p: SketchPen, leaf: Sprite, view: GameView, t: number): void {
  const { ctx } = p;
  const { open, shadow, furious, audible } = doorPose(view);
  const width = 1 - open * 0.8;
  if (open > 0 && !furious) {
    ctx.save();
    ctx.beginPath();
    arch(ctx);
    ctx.clip();
    p.at(196, Y + H - 2, () => drawMom(p, momMoodFor(currentChannel(view).id), t));
    ctx.restore();
  }
  ctx.drawImage(leaf, X - EDGE, Y - EDGE, (W + EDGE * 2) * width, H + EDGE * 2);
  const gap = Y + H - 13;
  p.box(X + 3, gap, (W - 6) * width, 12, 3, shadow > 0 ? '#fff2b8' : '#f7e6b4', LINE, 1.6);
  if (open === 0 && shadow > 0.02) {
    const foot = 13 + shadow * 17;
    ctx.globalAlpha = 0.5 + 0.45 * shadow;
    for (const x of [X + W / 2 - foot - 8, X + W / 2 + 8]) p.box(x, gap + 0.8, foot, 10.4, 4, LINE);
    ctx.globalAlpha = 1;
  }
  if (furious) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(X + W * width, Y - 90, 420, H + 110);
    ctx.clip();
    p.at(204, Y + H - 2, () => drawMom(p, 'furious', t), 0, 1.12);
    ctx.restore();
  }
  if (audible) drawFootstep(p, view.state.mom.time);
}

/** The word lands left and right in turn, in time with her steps. */
function drawFootstep(p: SketchPen, time: number): void {
  const step = Math.floor(time / 0.26);
  const phase = (time % 0.26) / 0.26;
  const side = step % 2 ? 1 : -1;
  const [x, y] = [X + W / 2 + side * 38, Y + H + 38 - phase * 6];
  p.at(x, y, () => p.shout(FOOTSTEP, 0, 0, 23, ROSE), side * 0.14, 1 + 0.25 * (1 - phase));
}
