import { UI } from '../content/ui';
import { el } from './dom';
import { icon } from './icons';

export interface TouchPadOptions {
  readonly channels: number;
  onSelect(channel: number): void;
  onPause(): void;
}

export interface TouchPad {
  readonly element: HTMLElement;
  /** Lights up the current channel. Without one the pad is off, but it keeps its place next to the picture. */
  update(channel: number | null): void;
}

/** Remote control for phones: a pause button and one button per channel. CSS shows it on touch screens only. */
export function createTouchPad({ channels, onSelect, onPause }: TouchPadOptions): TouchPad {
  /** Reacts to the finger going down. Waiting for a click would cost the player a tenth of a second. */
  const key = (className: string, label: string, content: Node | string, press: () => void) => {
    const element = el('button', className, content);
    element.type = 'button';
    element.setAttribute('aria-label', label);
    element.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      press();
    });
    return element;
  };
  const keys = Array.from({ length: channels }, (_, i) =>
    key('pad-key', UI.pad.channel(i + 1), String(i + 1), () => onSelect(i)),
  );
  const element = el('div', 'pad', key('pad-key pad-pause', UI.pad.pause, icon('pause'), onPause), ...keys);
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', UI.pad.label);

  let shown: number | null | undefined;
  return {
    element,
    update(channel) {
      if (channel === shown) return;
      shown = channel;
      element.classList.toggle('is-off', channel === null);
      keys.forEach((one, i) => one.setAttribute('aria-pressed', String(i === channel)));
    },
  };
}
