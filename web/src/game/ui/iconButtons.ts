import { UI } from '../content/ui';
import { button, el } from './dom';
import { icon, type IconName } from './icons';

function setIcon(element: HTMLElement, name: IconName): void {
  element.replaceChildren(icon(name));
}

export function createMuteButton(onChange: (muted: boolean) => void): HTMLButtonElement {
  let muted = false;
  const element = button(
    '',
    () => {
      muted = !muted;
      update();
      onChange(muted);
      // Space changes the channel. It must not press this button again.
      element.blur();
    },
    'icon-button mute',
  );
  const update = () => {
    setIcon(element, muted ? 'muted' : 'sound');
    element.setAttribute('aria-pressed', String(muted));
  };
  element.title = UI.mute;
  element.setAttribute('aria-label', UI.mute);
  update();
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
