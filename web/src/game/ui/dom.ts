import type { RichText } from '../content/ui';

type Child = Node | string;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

export function button(label: string, onClick: () => void, className = 'button'): HTMLButtonElement {
  const element = el('button', className, label);
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
}

export function richText(parts: RichText): Child[] {
  return parts.map((part) => (typeof part === 'string' ? part : el('b', '', part.bold)));
}
