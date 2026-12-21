import type { PenStyle } from '../../render/pen';

export const NIGHT = '#1b2447';
export const TEAL = '#2f5d62';
export const MOSS = '#4f6b3a';
export const LEAF = '#7fa35a';
export const WOOD = '#6b4630';
export const AMBER = '#f2b04a';
export const CREAM = '#ffe9b8';
/** Only for things that matter in play: lives, combo, danger. */
export const RED = '#a8322d';
export const SKIN = '#f1c69d';
export const SKIN_SHADE = '#d39a75';
/** Outlines are thin and brown, never black. */
export const LINE = '#4b3226';
export const PAPER = '#fbf1da';

export const PEN_STYLE: PenStyle = {
  lineWidth: 1.8,
  body: { weight: 700, family: '"Zen Maru Gothic",ui-rounded,system-ui,sans-serif' },
  display: { weight: 800, family: '"Sansita Swashed","Zen Maru Gothic",ui-rounded,system-ui,sans-serif' },
};

export const FONTS = ['700 20px "Zen Maru Gothic"', '800 40px "Sansita Swashed"'] as const;
