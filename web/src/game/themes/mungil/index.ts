import './theme.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { jitter, withAlpha } from '../../render/math';
import { PoseRig } from '../../render/pose';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { CreateTheme, GameView } from '../../render/theme';
import { clock, currentChannel, doorPose, isHotNow } from '../../render/view';
import { CHANNELS } from './channels';
import { drawKidArms, drawKidBody, type Kid } from './characters/kid';
import { KID_REST, kidMoodFor } from './characters/kidPoses';
import { drawDoor, paintLeaf } from './door';
import { drawHud } from './hud';
import { drawKeyVisual } from './keyvisual';
import { FONTS, RED } from './palette';
import { SketchPen } from './pen';
import { drawLamp, drawParty, drawTable, drawTvSet, paintLamp, paintTable } from './props';
import { paintRoom } from './room';
import { paintScenery, type Scenery } from './scenery';
import { drawWindow, paintWindow, type WindowArt } from './window';

const KID_X = 470;
const KID_Y = 402;

/** Everything painted before the first frame. */
interface Art {
  readonly room: Sprite;
  readonly window: WindowArt;
  readonly lamp: Sprite;
  readonly door: Sprite;
  readonly table: Sprite;
  readonly scenery: Scenery;
}

export const createMungil: CreateTheme = ({ surface, calm }) => {
  const p = new SketchPen(surface.ctx);
  const rig = new PoseRig(KID_REST);
  let art: Art | null = null;
  let last = -Infinity;
  /** The night on screen, what the kid reacted to last, and when. */
  let night: unknown = null;
  let mood = '';
  let moodSince = -Infinity;
  let party = 0;

  function moveKid(view: GameView, dt: number, now: number, jumped: boolean): Kid {
    const { furious, audible } = doorPose(view);
    const moment = { channelId: currentChannel(view).id, hot: isHotNow(view), caught: furious, alarmed: audible };
    const next = kidMoodFor(moment);
    const key = Object.values(moment).join();
    if (key !== mood) moodSince = jumped || calm ? -Infinity : now;
    mood = key;
    rig.aim(next.pose, jumped || calm);
    rig.advance(dt, now);
    const pop = Math.max(0, 1 - (now - moodSince) * 4);
    return { mood: next, pose: rig.pose, pop, zap: view.effects.channelFlash };
  }

  function drawGame(view: GameView, now: number): void {
    if (!art) return;
    const { ctx } = p;
    const { state, effects } = view;
    const passed = now - last;
    const jumped = passed < 0 || passed > 0.5 || night !== state;
    const dt = jumped ? 0 : passed;
    last = now;
    night = state;
    const channel = currentChannel(view);
    const hot = isHotNow(view);
    const kid = moveKid(view, dt, now, jumped);
    party += ((hot && !calm ? 1 : 0) - party) * (1 - Math.exp(-dt * 6));

    p.tremble(calm ? 0 : now);
    p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, '#e9c9b4');
    ctx.save();
    if (effects.shake > 0 && !calm) ctx.translate(jitter(effects.shake * 9), jitter(effects.shake * 9));
    ctx.drawImage(art.room, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    drawTvLight(p, hot ? '#ffcf5e' : channel.tint, hot && !calm ? 1.1 + 0.12 * Math.sin(now * 9) : 0.8);
    drawWindow(p, art.window, clock(view).progress, now);
    drawLamp(p, art.lamp);
    drawDoor(p, art.door, view, now);
    drawTvSet(p, now, { channelId: channel.id, channel: state.channel, hot, noise: effects.channelFlash });
    p.at(KID_X, KID_Y, () => drawKidBody(p, kid, now));
    drawTable(p, art.table, now);
    p.at(KID_X, KID_Y, () => drawKidArms(p, kid, now));
    if (party > 0.03) drawParty(p, now, party);
    ctx.restore();

    if (effects.flash > 0) {
      p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, withAlpha(RED, effects.flash * (calm ? 0.2 : 0.42)));
    }
    drawHud(p, view, now);
  }

  return {
    id: 'mungil',
    displayName: 'Mungil',
    channels: CHANNELS,
    fonts: FONTS,
    prepare() {
      const { scale } = surface;
      art = {
        room: paintSprite(STAGE_WIDTH, STAGE_HEIGHT, scale, paintRoom),
        window: paintWindow(scale),
        lamp: paintLamp(scale),
        door: paintLeaf(scale),
        table: paintTable(scale),
        scenery: paintScenery(scale),
      };
    },
    drawGame,
    drawScreen(screen, now) {
      if (!art) return;
      const t = calm ? 1 : now;
      p.tremble(t);
      drawKeyVisual(p, art.scenery, screen, t);
    },
    dispose() {
      art = null;
    },
  };
};

/** The TV colours the pale room, everywhere but on its own front. */
function drawTvLight(p: SketchPen, tint: string, power: number): void {
  const { ctx } = p;
  const light = ctx.createRadialGradient(730, 240, 60, 730, 240, 460);
  light.addColorStop(0, withAlpha(tint, 0.1 * power));
  light.addColorStop(0.3, withAlpha(tint, 0.42 * power));
  light.addColorStop(0.45, withAlpha(tint, 0.5 * power));
  light.addColorStop(1, withAlpha(tint, 0));
  ctx.globalCompositeOperation = 'multiply';
  p.rect(270, 0, STAGE_WIDTH - 270, STAGE_HEIGHT, light);
  ctx.globalCompositeOperation = 'source-over';
}
