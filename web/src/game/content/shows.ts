import type { ChannelRole } from '../core/state';

export interface Show {
  readonly role: ChannelRole;
  readonly name: string;
  /** What Mama says when she walks in and this is on. */
  readonly comments?: readonly string[];
}

/** The shows on air. A theme picks from these and adds its own look. */
export const SHOWS = {
  rumus: { role: 'study', name: 'Kelas Pak Rumus' },
  kucing: { role: 'fun', name: 'Kapten Kucing' },
  menantu: {
    role: 'filler',
    name: 'Menantu Tertukar',
    comments: ['Eh, itu menantunya kenapa?', 'Kok nangis lagi sih dia?'],
  },
  naga: {
    role: 'filler',
    name: 'Pendekar Naga',
    comments: ['Itu naganya kok pake tali?', 'Nontonnya jangan deket-deket.'],
  },
  pocong: {
    role: 'filler',
    name: 'Pocong Curhat',
    comments: ['Ih, Mama nggak mau liat!', 'Nanti kebawa mimpi, lho.'],
  },
  gosip: {
    role: 'filler',
    name: 'Gosip Tetangga',
    comments: ['Siapa? Siapa? Bu RT?', 'Eh, gedein dikit suaranya.'],
  },
  semut: {
    role: 'filler',
    name: 'Semut TV',
    comments: ['Antenanya digoyangin, Nak.', 'Kok isinya semut semua?'],
  },
} as const satisfies Record<string, Show>;

export type ShowId = keyof typeof SHOWS;
