import brand from '../../../brand.json';
import { UI } from '../content/ui';
import { button, el, richText } from './dom';
import { createOverlay, type Overlay } from './overlay';

export interface MenuOptions {
  onStart(): void;
}

/** Title screen. The logo is part of the canvas, so the heading is for screen readers only. */
export function createMenu({ onStart }: MenuOptions): Overlay {
  const { pitch, controls, start, note } = UI.menu;
  const keys = controls.map(({ keys, does }) => el('span', 'key', el('b', '', keys), ` ${does}`));
  return createOverlay(
    'title',
    brand.name,
    el('h1', 'visually-hidden', brand.name),
    el('p', 'pitch', ...richText(pitch)),
    el('div', 'keys', ...keys),
    button(start, onStart),
    el('p', 'note', note),
  );
}
