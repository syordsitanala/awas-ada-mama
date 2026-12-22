import type { ShowId } from '../game/content/shows';

export interface ShowBlurb {
  readonly text: string;
  /** What the show does for the player, if anything. */
  readonly effect?: string;
}

export const SHOW_BLURBS: Record<ShowId, ShowBlurb> = {
  kucing: {
    text: 'Pahlawan satu kampung lawan monster PR. Ini alasan kamu nggak ngerjain tugas.',
    effect: 'Seru naik',
  },
  rumus: { text: 'Tujuh kali delapan berapa? Buka ini, PR kelar.', effect: 'PR naik' },
  menantu: { text: 'Nangis, rahasia, lalu di-zoom tiga kali.' },
  naga: { text: 'Naganya terbang. Talinya kelihatan.' },
  pocong: { text: 'Capek lompat, butuh teman cerita.' },
  gosip: { text: 'Kabar terbaru, langsung dari gerobak sayur.' },
  semut: { text: 'Sinyalnya hilang. Semutnya tetap pawai.' },
};

/** By theme id. */
export const THEME_BLURBS: Record<string, string> = {
  chibi: 'Kepala besar, warna cerah, semuanya lebay. Sandal Mama selalu siap.',
  ghibli:
    'Malam musim hujan di kampung. Bianglala lepas dari pasar malam, melayang lewat jendela, dan mendarat jam sembilan.',
  mungil:
    'Keluarga trenggiling di liang bawah pohon. Gampang gemetar, gampang nangis, dan langsung gulung badan kalau ketahuan.',
  oren: 'Satu kucing oren main semua peran, dari Mama sampai Kapten Kucing. Mukanya datar terus, yang panik cuma wig-nya.',
};
