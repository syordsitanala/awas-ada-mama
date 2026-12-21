import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEMES } from '../src/game/themes/registry';

/** Every theme in the registry has to keep its side of the contract in render/theme.ts. */
describe.each(THEMES)('theme $displayName', ({ id, displayName, load }) => {
  /** Nothing is painted before prepare(), so an empty stand-in for the canvas is enough. */
  const surface = { ctx: {} as CanvasRenderingContext2D, scale: 1 };
  const create = async () => (await load())({ surface, calm: false });

  it('carries the id and name of its registry entry', async () => {
    const theme = await create();
    expect([theme.id, theme.displayName]).toEqual([id, displayName]);
  });

  it('has one study channel, one fun channel and enough fillers', async () => {
    const { channels } = await create();
    const count = (role: string) => channels.filter((channel) => channel.role === role).length;
    expect([count('study'), count('fun')]).toEqual([1, 1]);
    expect(count('filler')).toBeGreaterThanOrEqual(3);
  });

  it('gives every channel its own id, a name and a #rrggbb tint', async () => {
    const { channels } = await create();
    expect(new Set(channels.map((channel) => channel.id)).size).toBe(channels.length);
    for (const { name, tint } of channels) {
      expect(name).not.toBe('');
      expect(tint).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});

it('opens in a theme that exists', () => {
  expect(THEMES.map((theme) => theme.id)).toContain(DEFAULT_THEME);
});
