import './steps.css';
import { MOM_PRAISES } from '../../game/content/dialogue';
import { createGame } from '../../game/core/state';
import type { ChannelRole, GameState, MomPhase } from '../../game/core/state';
import { createRng } from '../../game/engine/rng';
import { createEffects, type Effects } from '../../game/render/effects';
import { themedLineup } from '../../game/render/view';
import { createChibi } from '../../game/themes/chibi';
import { calm, getCanvas, mountPreview } from '../preview';

const WIDTH = 540;
const HEIGHT = 356;

interface Step {
  readonly canvas: string;
  /** Top left of the part of the room that the camera sees. */
  readonly camera: readonly [number, number];
  /** Length of the loop in seconds. */
  readonly length: number;
  /** Sets the scene for one moment of the loop. */
  direct(at: number, state: GameState, effects: Effects): void;
}

function tuneTo(state: GameState, role: ChannelRole): void {
  state.channel = state.lineup.findIndex((slot) => slot.role === role);
}

function setMom(state: GameState, phase: MomPhase, time: number, duration: number): void {
  Object.assign(state.mom, { phase, time, duration });
}

const STEPS: readonly Step[] = [
  {
    canvas: '#step-watch',
    camera: [376, 68],
    length: 7,
    direct(at, state, effects) {
      tuneTo(state, 'fun');
      setMom(state, 'idle', 0, 1);
      state.hotScene.on = at > 3.6;
      effects.channelFlash = Math.max(0, 1 - at * 3.4);
    },
  },
  {
    canvas: '#step-listen',
    camera: [40, 158],
    length: 4.4,
    direct(at, state) {
      tuneTo(state, 'fun');
      if (at < 0.7) setMom(state, 'idle', 0, 1);
      else if (at < 3.4) setMom(state, 'approach', at - 0.7, 2.9);
      else setMom(state, 'recede', at - 3.4, 1);
    },
  },
  {
    canvas: '#step-switch',
    camera: [60, 80],
    length: 4.6,
    direct(at, state, effects) {
      const switched = at > 0.9;
      tuneTo(state, switched ? 'study' : 'fun');
      effects.channelFlash = switched ? Math.max(0, 1 - (at - 0.9) * 3.4) : 0;
      if (at < 1.4) setMom(state, 'approach', at, 1.4);
      else if (at < 3.4) setMom(state, 'peek', at - 1.4, 2);
      else if (at < 4) setMom(state, 'leave', at - 3.4, 0.6);
      else setMom(state, 'idle', 0, 1);
      effects.toast = at > 1.6 && at < 3.2 ? { kind: 'praise', text: MOM_PRAISES[0], left: (3.2 - at) / 1.6 } : null;
    },
  },
];

/** Three comic panels. Each one is a camera on the real game with a short script. */
export function mountSteps(): void {
  for (const { canvas, camera, length, direct } of STEPS) {
    mountPreview(getCanvas(canvas), { width: WIDTH, height: HEIGHT }, (surface) => {
      const theme = createChibi({ surface, calm });
      const state = createGame(theme.channels, createRng(4));
      const view = { state, lineup: themedLineup(state, theme.channels), effects: createEffects() };
      return {
        prepare: () => theme.prepare(),
        draw(time) {
          direct(calm ? length * 0.55 : time % length, state, view.effects);
          surface.ctx.translate(-camera[0], -camera[1]);
          theme.drawGame(view, time);
        },
      };
    });
  }
}
