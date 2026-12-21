import './theme.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { jitter, withAlpha } from '../../render/math';
import { onTwos, PoseRig } from '../../render/pose';
import { paintSprite, type Sprite } from '../../render/sprite';
import type { CreateTheme, GameView, Screen } from '../../render/theme';
import { clock, currentChannel, doorPose, isHotNow } from '../../render/view';
import { CHANNELS } from './channels';
import { drawKidArms, drawKidBody, drawKidVoice } from './characters/kid';
import { KID_REST, kidPoseFor } from './characters/kidPoses';
import { MOM_POSES, momMoodFor } from './characters/momPoses';
import { drawDoor, paintDoor, type DoorArt } from './door';
import { drawKnobs, SCREEN } from './furniture';
import { drawHud } from './hud';
import { drawKeyVisual } from './keyvisual';
import { drawLeaves } from './leaves';
import { Wind } from './wind';
import { FONTS, RED } from './palette';
import { CelPen } from './pen';
import { drawBucket, drawCat, drawCurtain, drawLamp } from './props';
import { paintRoom } from './room';
import { paintScenery, type Scenery } from './scenery';
import { paintSigns, type Signs } from './signs';
import { drawTable, paintTable } from './table';
import { drawTvPicture, paintShows, type ShowPaintings } from './tv';
import { drawWindowView, paintWindowView, type WindowView } from './window';

const KID_X = 470;
const KID_Y = 402;

/** Everything painted before the first frame. */
interface Art {
  readonly room: Sprite;
  readonly outside: WindowView;
  readonly door: DoorArt;
  readonly table: Sprite;
  readonly shows: ShowPaintings;
  readonly signs: Signs;
  readonly scenery: Scenery;
}

export const createGhibli: CreateTheme = ({ surface, calm }) => {
  const p = new CelPen(surface.ctx);
  const wind = new Wind();
  const kid = new PoseRig(KID_REST);
  const mom = new PoseRig(MOM_POSES.suspicious);
  let art: Art | null = null;
  let last = -Infinity;
  /** The night on screen, and the last things the two of them reacted to. */
  let night: unknown = null;
  let kidMood = '';
  let doorWasOpen = false;
  let leaves = 0;

  /** Time since the last frame. After a jump everything starts from rest. */
  function advance(t: number): { dt: number; jumped: boolean } {
    const passed = t - last;
    last = t;
    return passed >= 0 && passed < 0.5 ? { dt: passed, jumped: false } : { dt: 0, jumped: true };
  }

  function moveKid(view: GameView, snap: boolean, dt: number, t: number): void {
    const { furious, audible } = doorPose(view);
    const mood = { channelId: currentChannel(view).id, hot: isHotNow(view), caught: furious, alarmed: audible };
    const target = kidPoseFor(mood);
    const key = Object.values(mood).join();
    kid.aim(target, snap);
    if (key !== kidMood && !snap) kid.push('swing', (kid.pose.lean - target.lean) * 0.2);
    kidMood = key;
    kid.advance(dt, t);
  }

  function moveMom(view: GameView, snap: boolean, dt: number, t: number): void {
    const { open, furious } = doorPose(view);
    const target = MOM_POSES[furious ? 'furious' : momMoodFor(currentChannel(view).id)];
    const entering = open > 0 && !doorWasOpen;
    doorWasOpen = open > 0;
    mom.aim(target, snap || entering);
    if (entering && !snap) {
      mom.push('lean', 90);
      mom.push('swing', -3);
    }
    mom.advance(dt, t);
  }

  function drawGame(view: GameView, now: number): void {
    if (!art) return;
    const { ctx } = p;
    const { state, effects } = view;
    const t = onTwos(now);
    const { dt, jumped } = advance(now);
    const snap = jumped || calm || night !== state;
    night = state;
    const channel = currentChannel(view);
    const hot = isHotNow(view);
    const door = doorPose(view);
    wind.advance(dt, now, state.hotScene.on && !calm);
    leaves += ((hot && !calm ? 1 : 0) - leaves) * (1 - Math.exp(-dt * 5));
    moveKid(view, snap, dt, now);
    moveMom(view, snap, dt, now);

    p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, '#140d18');
    ctx.save();
    if (effects.shake > 0 && !calm) ctx.translate(jitter(effects.shake * 8), jitter(effects.shake * 8));
    drawWindowView(p, art.outside, clock(view).progress, now, wind.value);
    ctx.drawImage(art.room, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    const opening = state.mom.phase === 'peek';
    drawDoor(p, art.door, { door, opening, mom: mom.pose, walking: state.mom.time }, t, now, wind);
    drawCurtain(p, now, wind);
    drawLamp(p, now, wind);
    drawTvLight(p, hot ? '#ffb45c' : channel.tint, hot ? 1.3 : 0.94 + 0.06 * Math.sin(now * 9));
    p.at(SCREEN.x, SCREEN.y, () => {
      if (art) drawTvPicture(p, art.shows, channel.id, now, hot, effects.channelFlash);
    });
    drawKnobs(p, state.channel);
    drawCat(p, t);
    drawBucket(p, now);
    const mood = { channelId: channel.id, hot, caught: door.furious, alarmed: door.audible };
    p.at(KID_X, KID_Y, () => drawKidBody(p, kid.pose, t, wind.push(now)));
    drawTable(p, art.table, now, wind);
    p.at(KID_X, KID_Y, () => {
      drawKidArms(p, kid.pose, t, { channelId: channel.id, zap: effects.channelFlash });
      drawKidVoice(p, kid.pose, t, mood);
    });
    drawLeaves(p, now, leaves);
    ctx.restore();

    if (effects.flash > 0) {
      p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, withAlpha(RED, effects.flash * (calm ? 0.2 : 0.42)));
    }
    drawHud(p, art.signs, view, now, wind);
  }

  function drawScreen(screen: Screen, now: number): void {
    if (!art) return;
    wind.advance(advance(now).dt, now, false);
    drawKeyVisual(p, art.scenery, screen, calm ? 1 : now, wind);
  }

  return {
    id: 'ghibli',
    displayName: 'Pasar Malam',
    channels: CHANNELS,
    fonts: FONTS,
    prepare() {
      const { scale } = surface;
      art = {
        room: paintSprite(STAGE_WIDTH, STAGE_HEIGHT, scale, paintRoom),
        outside: paintWindowView(scale),
        door: paintDoor(scale),
        table: paintTable(scale),
        shows: paintShows(scale),
        signs: paintSigns(scale),
        scenery: paintScenery(scale),
      };
    },
    drawGame,
    drawScreen,
    dispose() {
      art = null;
    },
  };
};

/** The TV throws its colour on the wall, the floor and everyone in front of it. */
function drawTvLight(p: CelPen, tint: string, power: number): void {
  const { ctx } = p;
  const light = ctx.createRadialGradient(726, 236, 40, 726, 236, 440);
  // Weak in the middle: the front of the set does not light itself.
  light.addColorStop(0, withAlpha(tint, 0.1 * power));
  light.addColorStop(0.26, withAlpha(tint, 0.18 * power));
  light.addColorStop(0.4, withAlpha(tint, 0.24 * power));
  light.addColorStop(1, withAlpha(tint, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  p.rect(286, 0, STAGE_WIDTH - 286, STAGE_HEIGHT, light);
  ctx.restore();
}
