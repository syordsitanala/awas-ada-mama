import { onTwos } from '../../../render/pose';
import { drawArm, type Half, type Point } from '../characters/arms';
import { drawHead, HEAD_REST, type HeadOptions, type HeadPose, type Troupe } from '../characters/cat';
import { drawPart, type Part } from '../parts';
import type { FilmPen } from '../pen';

export const SCREEN_WIDTH = 212;
export const SCREEN_HEIGHT = 150;

/** Draws one show with the top left of the screen at the origin. */
export type TvScene = (p: FilmPen, cast: Troupe, t: number, hot: boolean) => void;

export function fillScreen(p: FilmPen, top: string, bottom = top): void {
  const fade = p.ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
  fade.addColorStop(0, top);
  fade.addColorStop(1, bottom);
  p.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, fade);
}

/** Words at the bottom of the picture. */
export function caption(p: FilmPen, text: string, size = 13.5): void {
  p.subtitle(text, SCREEN_WIDTH / 2, 141, size, 190);
}

export interface Actor {
  readonly top?: Part;
  /** The arm that belongs to the top, and where the paws are, from the middle of the head. */
  readonly arm?: Part;
  readonly left?: Point;
  readonly right?: Point;
  /** In the right paw, which is the origin. */
  readonly holds?: () => void;
  /** On top of the calm face that everybody has. */
  readonly head?: Partial<HeadPose>;
  readonly tilt?: number;
  readonly options?: HeadOptions;
  /** Hair and veils that hang behind the body. */
  readonly behind?: () => void;
  readonly front?: () => void;
}

/** (x, y) is the middle of the head. At size 1 it is 130 wide. */
export function drawActor(p: FilmPen, cast: Troupe, x: number, y: number, size: number, actor: Actor, t: number): void {
  const { top, arm, left, right, holds, head, tilt = 0, options, behind, front } = actor;
  const beat = onTwos(t + x * 0.01);
  const arms = (half: Half) => {
    if (arm && left) drawArm(p.ctx, arm, half, -1, [-46, 66], left);
    if (arm && right) drawArm(p.ctx, arm, half, 1, [46, 66], right);
  };
  p.at(
    x,
    y + Math.sin(beat * 2.2) * 0.7,
    () => {
      behind?.();
      if (top) p.at(0, 41, () => drawPart(p.ctx, top));
      arms('upper');
      const pose = { ...HEAD_REST, ...head };
      if (beat % 3.3 < 0.13) pose.open = 0.05;
      p.at(0, 0, () => drawHead(p.ctx, cast, pose, options), tilt);
      if (holds && right) p.at(right[0], right[1], holds);
      arms('lower');
      front?.();
    },
    0,
    size,
  );
}
