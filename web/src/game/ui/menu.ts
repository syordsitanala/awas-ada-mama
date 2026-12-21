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

const keyHint = ({ keys, does }: { readonly keys: string; readonly does: string }) =>
  el('span', 'key', el('b', '', keys), ` ${does}`);

/** Title screen. The logo is part of the canvas, so the heading is for screen readers only. */
export function createMenu({ themes, theme, onPickTheme, onStart }: MenuOptions): Overlay {
  const { pitch, controls, touchControls, rotate, note } = UI.menu;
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
  return createOverlay(
    'title',
    brand.name,
    el('h1', 'visually-hidden', brand.name),
    el('p', 'pitch', ...richText(pitch)),
    el('div', 'keys keyboard-only', ...controls.map(keyHint)),
    el('div', 'keys touch-only', ...touchControls.map(keyHint), el('span', 'key portrait-only', rotate)),
    picker,
    start,
    el('p', 'note', note),
  );
}
