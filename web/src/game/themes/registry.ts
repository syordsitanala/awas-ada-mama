import type { CreateTheme } from '../render/theme';
import { createChibi } from './chibi';

export interface ThemeEntry {
  readonly id: string;
  /** Shown to players. */
  readonly displayName: string;
  load(): Promise<CreateTheme>;
}

export const DEFAULT_THEME = 'chibi';

/** The default theme ships with the game. Every other theme loads when a player picks it. */
export const THEMES: readonly ThemeEntry[] = [
  { id: 'chibi', displayName: 'Chibi', load: () => Promise.resolve(createChibi) },
  { id: 'ghibli', displayName: 'Pasar Malam', load: async () => (await import('./ghibli')).createGhibli },
  { id: 'mungil', displayName: 'Mungil', load: async () => (await import('./mungil')).createMungil },
  { id: 'oren', displayName: 'Oren', load: async () => (await import('./oren')).createOren },
];
