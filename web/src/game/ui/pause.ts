import { UI } from '../content/ui';
import { button, el, richText } from './dom';
import { createOverlay, type Overlay } from './overlay';

export interface PauseOptions {
  onResume(): void;
  onQuit(): void;
}

export function createPause({ onResume, onQuit }: PauseOptions): Overlay {
  const { title, hint, resume, quit } = UI.pause;
  return createOverlay(
    'pause',
    title,
    el('h2', '', title),
    el('p', 'pitch keyboard-only', ...richText(hint)),
    el('div', 'row', button(resume, onResume), button(quit, onQuit, 'button ghost')),
  );
}
