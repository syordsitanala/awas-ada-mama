import type { PenStyle } from '../../render/pen';

/** The pencil: every outline and all text. */
export const LINE = '#5b4650';
export const EYE = '#46353d';
export const PAPER = '#fffaf1';
export const WHITE = '#fff';

/** The pangolin family: bare skin, and scales. */
export const CREAM = '#fff4e4';
export const SCALE = '#edc9a4';
export const SCALE_LIGHT = '#f7dcbd';
export const SCALE_SHADE = '#c18e68';

export const PINK = '#f9bfca';
export const BLUSH = '#f79fae';
export const ROSE = '#ec7c91';
export const RED = '#d94a62';
export const APRICOT = '#ffcb97';
export const BUTTER = '#ffe08f';
export const MINT = '#c3e6d3';
export const SAGE = '#86c2a0';
export const SKY = '#c2e2f4';
export const BLUE = '#79b8e6';
export const LILAC = '#cfc5f2';
export const VIOLET = '#9d8cd9';
export const WOOD = '#eac69c';
export const WOOD_SHADE = '#c9976b';
export const GROOVE = '#f0dfd0';
export const MUTED = '#8d7076';

/** Inside of a mouth, and the tongue. */
export const MOUTH = '#b9566a';
export const TONGUE = '#f4a3ab';
export const TEAR = '#c4e9fb';
export const TEAR_LINE = '#76aed0';

export const PEN_STYLE: PenStyle = {
  lineWidth: 2.3,
  body: { weight: 700, family: '"Mali",ui-rounded,"Comic Sans MS",system-ui,sans-serif' },
  display: { weight: 400, family: '"Cherry Bomb One","Mali",ui-rounded,system-ui,sans-serif' },
};

export const FONTS = ['700 20px "Mali"', '400 40px "Cherry Bomb One"'] as const;
