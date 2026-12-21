import './themes.css';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../game/engine/canvas';
import { CHANNELS } from '../../game/themes/chibi/channels';
import { THEMES, type ThemeEntry } from '../../game/themes/registry';
import { el } from '../../game/ui/dom';
import { THEME_BLURBS } from '../copy';
import { createDemo, type Demo } from '../demo';
import { calm, mountPreview } from '../preview';

function createThemeCard({ id, displayName, load }: ThemeEntry, index: number, demo: Demo): HTMLElement {
  const canvas = el('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `Tema ${displayName}`);
  mountPreview(canvas, { width: STAGE_WIDTH, height: STAGE_HEIGHT }, async (surface) => {
    const create = await load();
    const theme = create({ surface, calm });
    await Promise.allSettled(theme.fonts.map((font) => document.fonts.load(font)));
    return {
      prepare: () => theme.prepare(),
      draw(time) {
        demo.advanceTo(time);
        demo.draw(theme, time);
      },
    };
  });
  const text = el('div', 'theme-text', el('h3', '', displayName), el('p', '', THEME_BLURBS[id]));
  return el('article', `theme-card theme-${index + 1}`, el('div', 'theme-screen', canvas), text);
}

/** Every theme shows the same night at the same moment. */
export function mountThemes(): void {
  const demo = createDemo(CHANNELS, 8);
  document.querySelector('#theme-list')?.append(...THEMES.map((entry, index) => createThemeCard(entry, index, demo)));
}
