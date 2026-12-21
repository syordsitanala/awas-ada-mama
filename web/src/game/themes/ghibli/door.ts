import { FOOTSTEP } from '../../content/dialogue';
import { smooth } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { DoorPose } from '../../render/view';
import { drawMom } from './characters/mom';
import type { MomPose } from './characters/momPoses';
import { paintDoorLeaf, paintHallway } from './doorLeaf';
import type { Wind } from './motion';
import { LINE, PAPER } from './palette';
import { CelPen } from './pen';
import { DOOR, FLOOR } from './room';

const { x: X, y: Y, w: W, h: H } = DOOR;
const SLICES = 8;

export interface DoorArt {
  readonly leaf: Sprite;
  readonly hallway: Sprite;
}

export function paintDoor(scale: number): DoorArt {
  return {
    leaf: paintSprite(W, H, scale, (ctx) => paintDoorLeaf(ctx, W, H, new CelPen(ctx))),
    hallway: paintSprite(W, H, scale, (ctx) => paintHallway(ctx, W, H, new CelPen(ctx))),
  };
}

export interface DoorScene {
  readonly door: DoorPose;
  /** It is opening, not closing. */
  readonly opening: boolean;
  readonly mom: MomPose;
  /** Seconds since she started walking. Times the sound of her steps on screen. */
  readonly walking: number;
}

/** The door, the feet behind it, and Mama when it opens. `t` is the time for characters, `now` for light and wind. */
export function drawDoor(p: CelPen, art: DoorArt, scene: DoorScene, t: number, now: number, wind: Wind): void {
  const { ctx } = p;
  const { door, opening, mom, walking } = scene;
  const { open, shadow, furious, audible } = door;
  const width = W * (1 - 0.8 * (opening ? flingOpen(open) : smooth(open)));
  if (open > 0) ctx.drawImage(art.hallway, X, Y, W, H);
  drawLeaf(p, art.leaf, width);
  p.rect(X + 2, Y + H - 11, Math.max(0, width - 4), 9, `rgba(255,220,138,${shadow > 0 ? 0.95 : 0.55})`);
  if (open === 0) {
    drawSpill(p, shadow);
    if (shadow > 0.02) drawFeet(p, shadow);
  } else {
    drawFlood(p, X + width);
    ctx.save();
    ctx.beginPath();
    if (furious) ctx.rect(X + width, Y - 90, 380, H + 100);
    else ctx.rect(X + width, Y, W - width, H);
    ctx.clip();
    p.at(X + 112, Y + H - 2, () => drawMom(p, mom, t, now, wind));
    ctx.restore();
  }
  if (audible) drawFootstep(p, walking);
}

/** Shoots past wide open and falls back. */
function flingOpen(open: number): number {
  const left = open - 1;
  return 1 + 2.7 * left ** 3 + 1.7 * left ** 2;
}

/** It swings into the hallway, so the free edge gets smaller as it moves away. */
function drawLeaf(p: CelPen, leaf: Sprite, width: number): void {
  const { ctx } = p;
  if (width > W - 0.5) {
    ctx.drawImage(leaf, X, Y, W, H);
    return;
  }
  const away = 1 - width / W;
  const step = width / SLICES;
  for (let i = 0; i < SLICES; i++) {
    const far = away * ((i + 0.5) / SLICES);
    const top = far * 12;
    ctx.drawImage(
      leaf,
      (i * leaf.width) / SLICES,
      0,
      leaf.width / SLICES,
      leaf.height,
      X + i * step,
      Y + top,
      step + 0.7,
      H - top - far * 17,
    );
  }
  const edge = X + width;
  p.poly([X, Y, edge, Y + away * 12, edge, Y + H - away * 17, X, Y + H], `rgba(22,14,30,${away * 0.42})`);
  p.poly(
    [edge, Y + away * 12, edge + 6, Y + away * 12, edge + 6, Y + H - away * 17, edge, Y + H - away * 17],
    '#b07a4a',
  );
  p.line([edge, Y + away * 12, edge, Y + H - away * 17], LINE, 1.6);
}

/** Light that falls out from under the door onto the boards. */
function drawSpill(p: CelPen, shadow: number): void {
  const strength = shadow > 0 ? 0.62 : 0.36;
  const light = p.ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 34);
  light.addColorStop(0, `rgba(255,190,96,${strength})`);
  light.addColorStop(1, 'rgba(255,190,96,0)');
  p.poly([X + 4, FLOOR, X + W - 4, FLOOR, X + W + 14, FLOOR + 34, X - 14, FLOOR + 34], light);
}

/** Two feet stand in the light. They grow and darken as she comes closer. */
function drawFeet(p: CelPen, shadow: number): void {
  const foot = 12 + shadow * 16;
  const shade = `rgba(38,20,28,${0.5 + 0.45 * shadow})`;
  const reach = 12 + 20 * shadow;
  const long = p.ctx.createLinearGradient(0, FLOOR, 0, FLOOR + reach);
  long.addColorStop(0, `rgba(30,16,26,${0.75 * shadow})`);
  long.addColorStop(1, 'rgba(30,16,26,0)');
  for (const side of [-1, 1]) {
    const inner = X + W / 2 + side * 8;
    const outer = inner + side * foot;
    p.rect(Math.min(inner, outer), Y + H - 11, foot, 9, shade);
    p.poly([inner, FLOOR, outer, FLOOR, outer + side * 7, FLOOR + reach, inner + side * 3, FLOOR + reach], long);
  }
}

/** The open door throws a carpet of light into the room, with her shadow in it. */
function drawFlood(p: CelPen, edge: number): void {
  const { ctx } = p;
  const right = X + W;
  const light = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 96);
  light.addColorStop(0, 'rgba(255,196,104,.72)');
  light.addColorStop(1, 'rgba(255,196,104,0)');
  p.poly([edge, FLOOR, right, FLOOR, right + 74, FLOOR + 96, edge + 8, FLOOR + 96], light);
  const shade = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 80);
  shade.addColorStop(0, 'rgba(34,18,26,.6)');
  shade.addColorStop(1, 'rgba(34,18,26,0)');
  p.poly([X + 88, FLOOR, X + 136, FLOOR, X + 186, FLOOR + 80, X + 112, FLOOR + 80], shade);
}

/** The word lands left and right in turn, in time with her steps. */
function drawFootstep(p: CelPen, time: number): void {
  const step = Math.floor(time / 0.26);
  const phase = (time % 0.26) / 0.26;
  const right = step % 2 === 1;
  p.at(
    X + W / 2 + (right ? 36 : -36),
    Y + H + 42 - phase * 6,
    () => p.text(FOOTSTEP, 0, 0, 23, PAPER, { face: 'display', stroke: LINE, strokeWidth: 7 }),
    right ? 0.14 : -0.14,
    1 + 0.25 * (1 - phase),
  );
}
