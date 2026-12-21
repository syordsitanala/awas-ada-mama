import { UI } from '../content/ui';
import { button } from './dom';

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
    element.textContent = muted ? '\u{1F507}' : '\u{1F50A}';
    element.setAttribute('aria-pressed', String(muted));
  };
  element.title = UI.sound;
  element.setAttribute('aria-label', UI.sound);
  update();
  return element;
}
