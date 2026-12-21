export const MOM_CATCHES = [
  'Heh! Katanya ngerjain PR?',
  'Mama liat, lho.',
  'Kucing terus yang ditonton!',
  'PR-nya mana, Nak?',
  'Udah Mama bilang apa?!',
  'Sandal Mama mana?!',
] as const;

export const MOM_PRAISES = ['Anak pintar!', 'Bagus, lanjut ya.', 'Nah, gitu dong.'] as const;

export const TOASTS = {
  nearMiss: 'NYARIS!',
  hotScene: 'ADEGAN SERU! x2',
  combo: (total: number) => `COMBO x${total}`,
} as const;

/** Mama's remark when the night is over, by number of stars. */
export const CLEAR_REMARKS = [
  'PR beres, tapi Kapten Kucing kelewat semua.',
  '"Nah gitu dong." (sedikit yang kelewat)',
  '"Ya udah, tidur sana."',
  '"Tumben rajin." (padahal nonton full)',
] as const;

export const LATE_REMARK = '"Besok Mama umpetin remote-nya."';

/** What the kid mutters or yells, by what is going on. */
export const KID_SAYS = {
  caught: 'GLEK!',
  hot: 'WAAA!!',
  study: 'Huft...',
  drama: 'Hiks...',
  puzzled: '...',
  scared: 'Hiii!',
  gossip: 'Hah?!',
  static: '???',
  sorry: 'Ampun, Ma!',
} as const;

export const FOOTSTEP = 'TAP!';
