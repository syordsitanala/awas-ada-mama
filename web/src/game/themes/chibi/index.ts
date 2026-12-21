import './theme.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { jitter, withAlpha } from '../../render/math';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { CreateTheme, GameView } from '../../render/theme';
import { currentChannel, doorPose, isHotNow } from '../../render/view';
import { CHANNELS } from './channels';
import { drawKidArms, drawKidBody, KID_CAUGHT, kidPoseFor, type KidPose } from './characters/kid';
import { drawDoor } from './door';
import { drawHud } from './hud';
import { drawKeyVisual } from './keyvisual';
import { FONTS } from './palette';
import { ChibiPen } from './pen';
import { drawFan, drawTable, drawTvSet } from './props';
import { paintRoom } from './room';

const KID_X = 470;
const KID_Y = 402;

export const createChibi: CreateTheme = ({ surface, calm }) => {
  const p = new ChibiPen(surface.ctx);
  let room: Sprite | null = null;

  function drawGame(view: GameView, t: number): void {
    const { ctx } = p;
    const { state, effects } = view;
    const channel = currentChannel(view);
    const hot = isHotNow(view);
    p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, '#2a1a33');

    ctx.save();
    if (effects.shake > 0 && !calm) ctx.translate(jitter(effects.shake * 9), jitter(effects.shake * 9));
    if (room) ctx.drawImage(room, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    if (hot) drawTvLight(p, '#ffb43a', 1.35);
    else drawTvLight(p, channel.tint, channel.id === 'semut' ? 0.6 + Math.random() * 0.4 : 1);
    drawDoor(p, view, t);
    drawFan(p, t);
    drawTvSet(p, t, { channelId: channel.id, channel: state.channel, hot, noise: effects.channelFlash });
    const kid = kidPose(view, hot);
    p.at(KID_X, KID_Y, () => drawKidBody(p, t, kid));
    drawTable(p);
    p.at(KID_X, KID_Y, () => drawKidArms(p, t, kid));
    ctx.restore();

    if (effects.flash > 0) {
      p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, `rgba(255,70,90,${effects.flash * (calm ? 0.15 : 0.32)})`);
    }
    drawHud(p, view, t);
  }

  return {
    id: 'chibi',
    displayName: 'Chibi',
    channels: CHANNELS,
    fonts: FONTS,
    prepare() {
      room = paintSprite(STAGE_WIDTH, STAGE_HEIGHT, surface.scale, (ctx) => paintRoom(new ChibiPen(ctx)));
    },
    drawGame,
    drawScreen: (screen, t) => drawKeyVisual(p, screen, t, calm),
    dispose() {
      room = null;
    },
  };
};

function kidPose(view: GameView, hot: boolean): KidPose {
  const { furious, audible } = doorPose(view);
  const pose = furious ? KID_CAUGHT : kidPoseFor(currentChannel(view).id, hot);
  return { ...pose, alarmed: audible, zap: view.effects.channelFlash };
}

/** The room takes on the colour of whatever is on TV. */
function drawTvLight(p: ChibiPen, tint: string, power: number): void {
  const { ctx } = p;
  const light = ctx.createRadialGradient(726, 236, 30, 726, 236, 440);
  light.addColorStop(0, withAlpha(tint, 0.55 * Math.min(1.3, power)));
  light.addColorStop(0.5, withAlpha(tint, 0.2 * power));
  light.addColorStop(1, withAlpha(tint, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, light);
  ctx.restore();
}
