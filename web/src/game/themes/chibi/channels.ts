import { SHOWS } from '../../content/shows';
import type { ThemeChannel } from '../../render/theme';

export const CHANNELS: readonly ThemeChannel[] = [
  { id: 'rumus', ...SHOWS.rumus, tint: '#5fae86' },
  { id: 'kucing', ...SHOWS.kucing, tint: '#57b8f5' },
  { id: 'menantu', ...SHOWS.menantu, tint: '#e57fa6' },
  { id: 'naga', ...SHOWS.naga, tint: '#62c48a' },
  { id: 'pocong', ...SHOWS.pocong, tint: '#8a7be0' },
  { id: 'gosip', ...SHOWS.gosip, tint: '#f0b84f' },
  { id: 'semut', ...SHOWS.semut, tint: '#a9adb8' },
];
