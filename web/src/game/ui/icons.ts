/** Line icons in the colour of the text around them, so they look the same on every phone. */
const SHAPES = {
  sound:
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2"/>',
  muted: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="m16 9.5 5 5m0-5-5 5"/>',
  pause: '<path d="M8.5 5.5v13m7-13v13" stroke-width="3.6"/>',
  home: '<path d="M3.5 11.5 12 4.5l8.5 7M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
} as const;

export type IconName = keyof typeof SHAPES;

export function icon(name: IconName): SVGElement {
  const template = document.createElement('template');
  template.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[name]}</svg>`;
  return template.content.firstChild as SVGElement;
}
