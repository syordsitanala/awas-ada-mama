import { SHOWS } from '../../content/shows';
import type { ThemeChannel } from '../../render/theme';

export const CHANNELS: readonly ThemeChannel[] = [
  { id: 'rumus', ...SHOWS.rumus, tint: '#8fb35f' },
  { id: 'kucing', ...SHOWS.kucing, tint: '#6fb3c9' },
  { id: 'menantu', ...SHOWS.menantu, tint: '#c98a8a' },
  { id: 'naga', ...SHOWS.naga, tint: '#d8a04a' },
  { id: 'pocong', ...SHOWS.pocong, tint: '#7d86b8' },
  { id: 'gosip', ...SHOWS.gosip, tint: '#e3b36a' },
  { id: 'semut', ...SHOWS.semut, tint: '#9aa0a0' },
];
