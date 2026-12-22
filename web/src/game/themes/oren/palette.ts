import type { PenStyle } from '../../render/pen';

/** Orange cats in front of teal walls, as in every film poster since 2005. */
export const FUR = '#e8893a';
export const FUR_LIGHT = '#f9b56b';
export const FUR_DARK = '#8a4a1c';

export const INK = '#0b1f24';
export const NIGHT = '#0f2a33';
export const TEAL = '#1d4450';
export const TEAL_MID = '#2b5a5e';
export const TEAL_LIGHT = '#6fa79b';
export const MINT = '#a7d0c0';

export const CREAM = '#fff3dc';
export const SUBTITLE = '#ffe14a';
export const AMBER = '#ffb545';
export const RED = '#e0392c';
export const LASER = '#ff2a1a';
export const SKY = '#5ab6ff';
export const MUTED = '#9dbdb6';

export const PEN_STYLE: PenStyle = {
  lineWidth: 2,
  body: { weight: 800, family: '"Plus Jakarta Sans",system-ui,"Segoe UI",sans-serif' },
  display: { weight: 400, family: '"Chango","Plus Jakarta Sans",system-ui,sans-serif' },
};

export const FONTS = ['800 20px "Plus Jakarta Sans"', '400 40px "Chango"'] as const;
