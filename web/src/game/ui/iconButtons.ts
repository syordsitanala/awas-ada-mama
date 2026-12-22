import { UI } from '../content/ui';
import type { Fullscreen } from '../platform/fullscreen';
import { button, el } from './dom';
import { icon, type IconName } from './icons';

/** An icon that shows whether something is on. */
function createSwitch(className: string, label: string, onClick: () => void) {
  const element = button(
    '',
    () => {
      onClick();
      // Space changes the channel. It must not press this button again.
      element.blur();
    },
    `icon-button ${className}`,
  );
  element.title = label;
  element.setAttribute('aria-label', label);
  return {
    element,
    show(name: IconName, on: boolean) {
      element.replaceChildren(icon(name));
      element.setAttribute('aria-pressed', String(on));
    },
  };
}

export function createMuteButton(onChange: (muted: boolean) => void): HTMLButtonElement {
  let muted = false;
  const { element, show } = createSwitch('mute', UI.mute, () => {
    muted = !muted;
    update();
    onChange(muted);
  });
  const update = () => show(muted ? 'muted' : 'sound', muted);
  update();
  return element;
}

export function createFullscreenButton(fullscreen: Fullscreen): HTMLButtonElement {
  const { element, show } = createSwitch('fullscreen', UI.fullscreen, () => fullscreen.toggle());
  const update = (full: boolean) => show(full ? 'shrink' : 'expand', full);
  fullscreen.onChange(update);
  update(false);
  return element;
}

/** Back to the landing page, from the menu only. */
export function createHomeLink(): HTMLAnchorElement {
  const element = el('a', 'icon-button home', icon('home'));
  element.href = '/';
  element.title = UI.menu.home;
  element.setAttribute('aria-label', UI.menu.home);
  return element;
}
