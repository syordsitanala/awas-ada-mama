import { el } from './dom';

export interface Overlay {
  readonly element: HTMLElement;
  show(): void;
  hide(): void;
}

/**
 * A card on top of the canvas, hidden until show(). The card itself takes the focus, not its button: a player who is
 * still hitting Space when the night ends should not skip the results.
 */
export function createOverlay(name: string, label: string, ...content: (Node | string)[]): Overlay {
  const card = el('div', 'card', ...content);
  card.tabIndex = -1;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', label);
  const element = el('div', `overlay overlay-${name}`, card);
  element.hidden = true;
  return {
    element,
    show() {
      element.hidden = false;
      card.focus({ preventScroll: true });
    },
    hide() {
      element.hidden = true;
    },
  };
}
