import brand from '../../../brand.json';
import { UI } from '../content/ui';
import { button, el, richText } from './dom';
import { createOverlay, type Overlay } from './overlay';
import { createThemePicker, type ThemeOption } from './themePicker';

export interface MenuOptions {
  readonly themes: readonly ThemeOption[];
  /** Id of the theme that is on when the menu opens. */
  readonly theme: string;
  onPickTheme(id: string): Promise<void>;
  onStart(): void;
}

/** Title screen. The logo is part of the canvas, so the heading is for screen readers only. */
export function createMenu({ themes, theme, onPickTheme, onStart }: MenuOptions): Overlay {
  const { pitch, controls, note } = UI.menu;
  const start = button(UI.menu.start, onStart);
  const picker = createThemePicker(themes, theme, async (id) => {
    // A night must not start in a theme that is about to go away.
    start.disabled = true;
    try {
      await onPickTheme(id);
    } finally {
      start.disabled = false;
    }
  });
  const keys = controls.map(({ keys, does }) => el('span', 'key', el('b', '', keys), ` ${does}`));
  return createOverlay(
    'title',
    brand.name,
    el('h1', 'visually-hidden', brand.name),
    el('p', 'pitch', ...richText(pitch)),
    el('div', 'keys', ...keys),
    picker,
    start,
    el('p', 'note', note),
  );
}
