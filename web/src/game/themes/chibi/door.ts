import { ROOM_TEXT } from '../../content/room';
import { FOOTSTEP } from '../../content/dialogue';
import type { GameView } from '../../render/theme';
import { currentChannel, doorPose } from '../../render/view';
import { drawMom, momMoodFor } from './characters/mom';
import { INK, TRIM, WHITE, WOOD, YELLOW } from './palette';
import type { ChibiPen } from './pen';

const X = 86;
const Y = 104;
const W = 176;
const H = 302;
const PANEL = '#eba763';

/** The door, the feet behind it, and Mama when it opens. */
export function drawDoor(p: ChibiPen, view: GameView, t: number): void {
  const { open, shadow, furious, audible } = doorPose(view);
  p.box(X - 13, Y - 13, W + 26, H + 15, 9, TRIM, INK, 3.4);
  const hallway = p.ctx.createLinearGradient(0, Y, 0, Y + H);
  hallway.addColorStop(0, '#fff0b8');
  hallway.addColorStop(1, '#ffb778');
  p.rect(X, Y, W, H, hallway);

  const width = W * (1 - open * 0.8);
  drawLeaf(p, width);
  p.rect(X + 2, Y + H - 11, Math.max(0, width - 4), 9, `rgba(255,232,150,${shadow > 0 ? 0.95 : 0.55})`);
  if (open === 0 && shadow > 0.02) {
    const foot = 12 + shadow * 16;
    const shade = `rgba(59,36,64,${0.5 + 0.45 * shadow})`;
    p.rect(X + W / 2 - foot - 8, Y + H - 11, foot, 9, shade);
    p.rect(X + W / 2 + 8, Y + H - 11, foot, 9, shade);
  }
  p.box(X, Y, W, H, 4, null, INK, 3.2);

  if (open > 0) {
    const { ctx } = p;
    ctx.save();
    ctx.beginPath();
    if (furious) ctx.rect(X + width, Y - 70, 380, H + 80);
    else ctx.rect(X + width, Y, W - width, H);
    ctx.clip();
    p.at(196, Y + H - 2, () => drawMom(p, t, furious ? 'furious' : momMoodFor(currentChannel(view).id)));
    ctx.restore();
  }
  if (audible) drawFootstep(p, view.state.mom.time);
}

function drawLeaf(p: ChibiPen, width: number): void {
  p.box(X, Y, width, H, 4, WOOD, INK, 3.2);
  if (width > 56) {
    p.box(X + 15, Y + 18, width - 30, 112, 10, PANEL, INK, 2.8);
    p.box(X + 15, Y + 152, width - 30, 122, 10, PANEL, INK, 2.8);
    p.oval(X + width - 15, Y + 141, 8, 8, YELLOW, INK, 2.8);
  }
  if (width > 130) {
    const middle = X + width / 2;
    p.line([middle, Y + 34, middle - 26, Y + 56], INK, 2.4);
    p.line([middle, Y + 34, middle + 26, Y + 56], INK, 2.4);
    p.box(middle - 38, Y + 54, 76, 34, 11, '#ff9ec4', INK, 2.8);
    p.text(ROOM_TEXT.door, middle, Y + 78, 20, WHITE, { stroke: INK, strokeWidth: 5 });
  }
}

/** The word lands left and right in turn, in time with her steps. */
function drawFootstep(p: ChibiPen, time: number): void {
  const step = Math.floor(time / 0.26);
  const phase = (time % 0.26) / 0.26;
  const right = step % 2 === 1;
  p.at(
    X + W / 2 + (right ? 36 : -36),
    Y + H + 40 - phase * 6,
    () => p.shout(FOOTSTEP, 0, 0, 21, WHITE, 8),
    right ? 0.14 : -0.14,
    1 + 0.25 * (1 - phase),
  );
}
