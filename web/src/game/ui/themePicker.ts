import { UI } from '../content/ui';
import { el } from './dom';

export interface ThemeOption {
  readonly id: string;
  readonly displayName: string;
}

/** Time for the browser to show the loading text before painting blocks the page. */
const BREATHER = 50;

/** One radio button per theme. When loading fails, the choice goes back to the theme that is still on. */
export function createThemePicker(
  themes: readonly ThemeOption[],
  selected: string,
  onPick: (id: string) => Promise<void>,
): HTMLElement {
  const status = el('span', 'theme-status');
  status.setAttribute('role', 'status');
  let current = selected;

  const inputs = themes.map(({ id }) => {
    const input = el('input');
    input.type = 'radio';
    input.name = 'theme';
    input.value = id;
    input.checked = id === selected;
    input.addEventListener('change', () => void pick(id));
    return input;
  });

  async function pick(id: string): Promise<void> {
    for (const input of inputs) input.disabled = true;
    status.textContent = UI.themes.loading;
    await new Promise((resolve) => setTimeout(resolve, BREATHER));
    try {
      await onPick(id);
      current = id;
      status.textContent = '';
    } catch {
      status.textContent = UI.themes.failed;
    }
    for (const input of inputs) {
      input.disabled = false;
      input.checked = input.value === current;
      if (input.checked) input.focus({ preventScroll: true });
    }
  }

  const label = el('span', 'theme-label', UI.themes.label);
  label.id = 'theme-label';
  const choices = themes.map(({ displayName }, i) =>
    el('label', 'theme-option', inputs[i], el('span', '', displayName)),
  );
  const group = el('div', 'theme-picker', label, ...choices, status);
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-labelledby', label.id);
  return group;
}
