import './channels.css';
import { el } from '../../game/ui/dom';
import type { ThemeChannel } from '../../game/render/theme';
import { CHANNELS } from '../../game/themes/chibi/channels';
import { ChibiPen } from '../../game/themes/chibi/pen';
import { drawTvPicture } from '../../game/themes/chibi/tv';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../game/themes/chibi/tv/scene';
import { PICTURES, say, SHOW_BLURBS } from '../copy/live';
import { mountPreview } from '../preview';

/** The show everybody came for gets the big TV. */
const ORDER = [...CHANNELS].sort((a, b) => Number(b.role === 'fun') - Number(a.role === 'fun'));

function createTv(channel: ThemeChannel): HTMLElement {
  const { text, effect } = SHOW_BLURBS[channel.id as keyof typeof SHOW_BLURBS];
  const canvas = el('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', PICTURES.show(channel.name));
  const title = el('h3', '', channel.name);
  if (effect) title.append(' ', el('span', 'effect', say(effect)));
  const set = el('li', `small-tv role-${channel.role}`, canvas, el('div', 'label', title, el('p', '', say(text))));
  set.style.setProperty('--tint', channel.tint);

  mountPreview(canvas, { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, maxScale: 4 }, ({ ctx }) => {
    const pen = new ChibiPen(ctx);
    return {
      draw(time) {
        // Adegan Seru comes and goes, as in the game.
        const hot = channel.role === 'fun' && time % 12 > 7;
        pen.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, '#5b3a63');
        drawTvPicture(pen, channel.id, time, hot);
      },
    };
  });
  return set;
}

export function mountChannels(): void {
  document.querySelector('#tv-wall')?.append(...ORDER.map(createTv));
}
