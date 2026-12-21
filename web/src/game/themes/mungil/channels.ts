import { SHOWS } from '../../content/shows';
import type { ThemeChannel } from '../../render/theme';

export const CHANNELS: readonly ThemeChannel[] = [
  { id: 'rumus', ...SHOWS.rumus, tint: '#8fd3ae' },
  { id: 'kucing', ...SHOWS.kucing, tint: '#8ccbf3' },
  { id: 'menantu', ...SHOWS.menantu, tint: '#f7a6bf' },
  { id: 'naga', ...SHOWS.naga, tint: '#a5d99a' },
  { id: 'pocong', ...SHOWS.pocong, tint: '#b3a5ee' },
  { id: 'gosip', ...SHOWS.gosip, tint: '#f8ce7a' },
  { id: 'semut', ...SHOWS.semut, tint: '#b9bdca' },
];
