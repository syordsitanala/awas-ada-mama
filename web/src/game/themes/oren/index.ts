import './theme.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { jitter, withAlpha } from '../../render/math';
import { PoseRig } from '../../render/pose';
import type { Sprite } from '../../render/sprite';
import type { CreateTheme, GameView } from '../../render/theme';
import { clock, currentChannel, doorPose, isHotNow } from '../../render/view';
import { CHANNELS } from './channels';
import { paintCast, type Cast } from './characters/cat';
import { paintCostumes } from './characters/costumes';
import { drawKidArms, drawKidBody, KID, type Kid } from './characters/kid';
import { KID_REST, kidMoodFor } from './characters/kidPoses';
import { drawDoor, paintLeaf } from './door';
import { drawHud } from './hud';
import { createSoftKid, drawKeyVisual, type Posters } from './keyvisual';
import { drawLaser } from './laser';
import { paintLogo } from './logo';
import { FONTS, INK, RED } from './palette';
import { shrink } from './parts';
import { FilmPen } from './pen';
import { drawBars, drawTable, drawTvLight, drawTvSet, paintTable } from './props';
import { paintRoom } from './room';
import { paintSets } from './sets';
import { paintGlass } from './tv';
import { drawWindowClock, paintCurtain } from './window';

/** Real pixels per unit of a puppet, for close-ups. In the room and on TV they are smaller. */
const CLOSE_UP = 1.5;
const IN_ROOM = 0.62;
const ON_TV = 0.46;
const BARS = 34;

/** Everything painted before the first frame. */
interface Art {
  readonly cast: Cast;
  readonly room: Sprite;
  readonly leaf: Sprite;
  readonly curtain: Sprite;
  readonly table: Sprite;
  readonly posters: Posters;
}

export const createOren: CreateTheme = ({ surface, calm }) => {
  const p = new FilmPen(surface.ctx);
  const rig = new PoseRig(KID_REST);
  let art: Art | null = null;
  let last = -Infinity;
  /** The night on screen, and what the kid reacted to last. */
  let night: unknown = null;
  let mood = '';
  let laser = 0;
  let bars = 0;

  function moveKid(view: GameView, dt: number, now: number, jumped: boolean): Kid {
    const { furious, audible } = doorPose(view);
    const moment = { channelId: currentChannel(view).id, hot: isHotNow(view), caught: furious, alarmed: audible };
    const next = kidMoodFor(moment);
    const key = Object.values(moment).join();
    const snap = jumped || calm;
    rig.aim(next.pose, snap);
    if (key !== mood && !snap) {
      // The wig always finds out a moment later.
      rig.push('wigY', furious ? -420 : -130);
      rig.push('wigTilt', next.pose.turn > 0 ? -1.6 : 1.6);
    }
    mood = key;
    rig.advance(dt, now);
    return { mood: next, pose: rig.pose, zap: view.effects.channelFlash };
  }

  function drawGame(view: GameView, now: number): void {
    if (!art) return;
    const { ctx } = p;
    const { cast, posters } = art;
    const { state, effects } = view;
    const passed = now - last;
    const jumped = passed < 0 || passed > 0.5 || night !== state;
    const dt = jumped ? 0 : passed;
    last = now;
    night = state;
    const channel = currentChannel(view);
    const hot = isHotNow(view);
    const kid = moveKid(view, dt, now, jumped);
    const { furious } = doorPose(view);
    laser += ((hot && !calm ? 1 : 0) - laser) * (1 - Math.exp(-dt * 12));
    bars += ((furious ? 1 : 0) - bars) * (jumped || calm ? 1 : 1 - Math.exp(-dt * 14));

    p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, INK);
    ctx.save();
    if (effects.shake > 0 && !calm) ctx.translate(jitter(effects.shake * 9), jitter(effects.shake * 9));
    ctx.drawImage(art.room, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    drawTvLight(p, hot ? '#ffae4a' : channel.tint, hot && !calm ? 0.85 + 0.13 * Math.sin(now * 9) : 0.55);
    drawWindowClock(p, cast, art.curtain, clock(view), now);
    drawDoor(p, cast, art.leaf, view, now);
    const set = { channelId: channel.id, channel: state.channel, hot, noise: effects.channelFlash };
    drawTvSet(p, posters.broadcast, set, now);
    p.at(KID.x, KID.y, () => drawKidBody(p, cast, kid, now), 0, KID.size);
    drawTable(p, art.table);
    p.at(KID.x, KID.y, () => drawKidArms(p, cast, kid, now), 0, KID.size);
    if (laser > 0.03) drawLaser(p, now, laser);
    ctx.restore();

    if (effects.flash > 0) {
      p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, withAlpha(RED, effects.flash * (calm ? 0.2 : 0.42)));
    }
    if (bars > 0.01) drawBars(p, bars * BARS);
    drawHud(p, view, now);
  }

  return {
    id: 'oren',
    displayName: 'Oren',
    channels: CHANNELS,
    fonts: FONTS,
    prepare() {
      const { scale } = surface;
      const big = paintCast(CLOSE_UP * scale);
      const troupe = { ...shrink(big, ON_TV), ...paintCostumes(CLOSE_UP * ON_TV * scale, big.bareArm) };
      art = {
        cast: shrink(big, IN_ROOM),
        room: paintRoom(scale, troupe),
        leaf: paintLeaf(scale),
        curtain: paintCurtain(scale),
        table: paintTable(scale),
        posters: {
          sets: paintSets(scale, big),
          logo: paintLogo(scale, big),
          cast: big,
          broadcast: { cast: troupe, glass: paintGlass(scale) },
          soft: createSoftKid(),
        },
      };
    },
    drawGame,
    drawScreen(screen, now) {
      if (art) drawKeyVisual(p, art.posters, screen, calm ? 1 : now);
    },
    dispose() {
      art = null;
    },
  };
};
