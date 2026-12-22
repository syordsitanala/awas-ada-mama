import { SHOWS } from '../../content/shows';
import type { ThemeChannel } from '../../render/theme';

export const CHANNELS: readonly ThemeChannel[] = [
  { id: 'rumus', ...SHOWS.rumus, tint: '#7fc79a' },
  { id: 'kucing', ...SHOWS.kucing, tint: '#5ab6ff' },
  { id: 'menantu', ...SHOWS.menantu, tint: '#ff9fbf' },
  { id: 'naga', ...SHOWS.naga, tint: '#a8e05f' },
  { id: 'pocong', ...SHOWS.pocong, tint: '#9a8cff' },
  { id: 'gosip', ...SHOWS.gosip, tint: '#ffb648' },
  { id: 'semut', ...SHOWS.semut, tint: '#c3ced9' },
];
