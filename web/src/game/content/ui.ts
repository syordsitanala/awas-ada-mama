import brand from '../../../brand.json';

/** The name as two logo lines: the first word, then the rest. */
export const LOGO_LINES: readonly [string, string] = [
  brand.name.split(' ')[0],
  brand.name.split(' ').slice(1).join(' '),
];

export const HUD = {
  homework: 'PR',
  fun: 'Seru',
  score: 'Skor',
  night: (night: number) => `Malam ${night}`,
  hotIn: (seconds: number) => `Adegan Seru ${seconds} dtk lagi`,
  hotNow: (seconds: number) => `Adegan Seru! ${seconds} dtk`,
} as const;

export const UI = {
  canvas: `Game ${brand.name}`,
  mute: 'Matikan suara',
  fullscreen: 'Layar penuh',
  pad: {
    label: 'Remote TV',
    pause: 'Jeda',
    channel: (number: number) => `Saluran ${number}`,
  },
  menu: {
    pitch: [
      'Disuruh ngerjain PR, tapi ',
      { bold: 'Kapten Kucing' },
      ' tayang malam ini. Nonton diam-diam, lalu balik ke ',
      { bold: 'Kelas Pak Rumus' },
      ' sebelum Mama ngintip.',
    ],
    controls: [
      { keys: 'Klik / Spasi', does: 'berikutnya' },
      { keys: '\u2190 \u2192', does: 'pindah' },
      { keys: '1\u20135', does: 'langsung' },
    ],
    touchControls: [
      { keys: 'Tap layar', does: 'berikutnya' },
      { keys: 'Tombol 1\u20135', does: 'langsung' },
    ],
    rotate: 'Miringin HP biar layarnya gede',
    start: 'Mulai Malam 1',
    note: 'PR harus 100% sebelum jam 21:00. Makin lama tahan di Kapten Kucing, Seru naik makin cepat (sampai x3). Pas Adegan Seru, naiknya dobel.',
    home: 'Ke halaman depan',
  },
  themes: {
    label: 'Tema',
    loading: 'Memuat\u2026',
    failed: 'Gagal memuat. Coba lagi.',
  },
  pause: {
    title: 'Jeda',
    hint: ['Tekan ', { bold: 'P' }, ' atau ', { bold: 'Esc' }, ' buat lanjut.'],
    resume: 'Lanjut',
    quit: 'Keluar',
  },
  clear: {
    title: (night: number) => `Malam ${night} lolos!`,
    fun: 'Seru',
    nearMisses: 'Nyaris',
    score: 'Skor',
    next: 'Malam Berikutnya',
  },
  over: {
    caught: 'Ketahuan!',
    late: 'Jam 21:00, PR belum kelar',
    night: 'Malam',
    score: 'Skor',
    best: 'Terbaik',
    retry: 'Coba Lagi',
    menu: 'Menu',
  },
} as const;

/** Plain text mixed with bold parts. */
export type RichText = readonly (string | { readonly bold: string })[];

export function formatNumber(value: number): string {
  return value.toLocaleString('id-ID');
}
