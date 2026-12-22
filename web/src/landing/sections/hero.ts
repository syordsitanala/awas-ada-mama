import './big-tv.css';
import './hero.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../game/engine/canvas';
import { createChibi } from '../../game/themes/chibi';
import { drawKidArms, drawKidBody, type KidPose } from '../../game/themes/chibi/characters/kid';
import { drawMom } from '../../game/themes/chibi/characters/mom';
import { ChibiPen } from '../../game/themes/chibi/pen';
import { createDemo } from '../demo';
import { calm, getCanvas, mountPreview } from '../preview';

const KID: KidPose = {
  eye: 'star',
  mouth: 'smile',
  mouthSize: 0.24,
  blush: 0.65,
  hop: 4,
  arms: 'hero',
  effect: 'love',
  lookX: -0.6,
};

/** The big TV plays the game by itself. Mama and the kid stand next to it. */
export function mountHero(): void {
  mountPreview(getCanvas('#hero-screen'), { width: STAGE_WIDTH, height: STAGE_HEIGHT }, (surface) => {
    const theme = createChibi({ surface, calm });
    const demo = createDemo(theme.channels, 21);
    return {
      prepare: () => theme.prepare(),
      draw(time) {
        demo.advanceTo(time);
        demo.draw(theme, time);
      },
    };
  });

  mountPreview(getCanvas('#hero-mom'), { width: 270, height: 272, maxScale: 3, alpha: true }, ({ ctx }) => {
    const pen = new ChibiPen(ctx);
    return { draw: (time) => pen.at(135, 266, () => drawMom(pen, time, 'furious')) };
  });

  mountPreview(getCanvas('#hero-kid'), { width: 220, height: 262, maxScale: 3, alpha: true }, ({ ctx }) => {
    const pen = new ChibiPen(ctx);
    return {
      draw: (time) =>
        pen.at(108, 248, () => {
          drawKidBody(pen, time, KID);
          drawKidArms(pen, time, KID);
        }),
    };
  });
}
