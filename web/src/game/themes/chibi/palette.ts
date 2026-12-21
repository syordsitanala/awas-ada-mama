import type { PenStyle } from '../../render/pen';

export const INK = '#3b2440';
export const SKIN = '#ffdcc2';
export const MUTED = '#6d5269';
export const CREAM = '#fff8ea';
export const WHITE = '#fff';
export const YELLOW = '#ffd84d';
export const PINK = '#ff6f8f';
export const BLUE = '#58b7f0';
export const RED = '#d92f4c';
export const TRIM = '#ffe9c7';
export const WOOD = '#d98a4e';
export const GROOVE = '#ead9c2';

export const PAJAMA = '#ffc94d';
export const DRESS = '#f2699c';
export const KID_HAIR = '#54324a';
export const MOM_HAIR = '#3d2b4f';

export const PEN_STYLE: PenStyle = {
  lineWidth: 3,
  body: { weight: 800, family: '"Baloo 2",ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif' },
  display: { weight: 400, family: '"Mochiy Pop One","Baloo 2",ui-rounded,system-ui,sans-serif' },
};

export const FONTS = ['800 20px "Baloo 2"', '400 40px "Mochiy Pop One"'] as const;
