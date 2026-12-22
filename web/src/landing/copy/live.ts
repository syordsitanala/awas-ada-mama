import type { ShowId } from '../../game/content/shows';
import type { Language, Words } from './page';

/** What the scripts add to the page. The words that are always there live in page.ts. */

const language: Language = document.documentElement.lang === 'en' ? 'en' : 'id';

export const say = (words: Words): string => words[language];

export interface ShowBlurb {
  readonly text: Words;
  /** What the show does for the player, if anything. */
  readonly effect?: Words;
}

/** The English page translates the names, because the game keeps the Indonesian ones. */
export const SHOW_BLURBS: Record<ShowId, ShowBlurb> = {
  kucing: {
    text: {
      id: 'Pahlawan satu kampung lawan monster PR. Ini alasan kamu nggak ngerjain tugas.',
      en: 'Captain Cat. The hero of the whole village fights the homework monster. He is the reason yours isn’t done.',
    },
    effect: { id: 'Seru naik', en: 'Fun up' },
  },
  rumus: {
    text: {
      id: 'Tujuh kali delapan berapa? Buka ini, PR kelar.',
      en: 'Mr. Formula’s Class. What is seven times eight? Leave it on and your homework gets done.',
    },
    effect: { id: 'PR naik', en: 'Homework up' },
  },
  menantu: {
    text: {
      id: 'Nangis, rahasia, lalu di-zoom tiga kali.',
      en: 'The Swapped Bride. Tears, secrets, and then three zooms in a row.',
    },
  },
  naga: {
    text: { id: 'Naganya terbang. Talinya kelihatan.', en: 'Dragon Warrior. The dragon flies. So do its strings.' },
  },
  pocong: {
    text: {
      id: 'Capek lompat, butuh teman cerita.',
      en: 'A Ghost Opens Up. Tired of hopping around in a shroud, and in need of a friend.',
    },
  },
  gosip: {
    text: {
      id: 'Kabar terbaru, langsung dari gerobak sayur.',
      en: 'Neighbourhood Gossip. Breaking news, live from the vegetable cart.',
    },
  },
  semut: {
    text: {
      id: 'Sinyalnya hilang. Semutnya tetap pawai.',
      en: 'Ant TV. Indonesians call TV static “ants”. No signal, but the parade goes on.',
    },
  },
};

/** By theme id. */
export const THEME_BLURBS: Record<string, Words> = {
  chibi: {
    id: 'Kepala besar, warna cerah, semuanya lebay. Sandal Mama selalu siap.',
    en: 'Big heads, bright colours, and far too much drama. Mama’s sandal is always ready.',
  },
  ghibli: {
    id: 'Malam musim hujan di kampung. Bianglala lepas dari pasar malam, melayang lewat jendela, dan mendarat jam sembilan.',
    en: 'Night Fair. A rainy night in the village. The Ferris wheel breaks loose, drifts past the window and lands at nine o’clock.',
  },
  mungil: {
    id: 'Keluarga trenggiling di liang bawah pohon. Gampang gemetar, gampang nangis, dan langsung gulung badan kalau ketahuan.',
    en: 'Tiny. A pangolin family in a burrow under a tree. Quick to tremble, quick to cry, and rolled up in a ball the moment they get caught.',
  },
  oren: {
    id: 'Satu kucing oren main semua peran, dari Mama sampai Kapten Kucing. Mukanya datar terus, yang panik cuma wig-nya.',
    en: 'Ginger. One orange cat plays every part, from Mama to Kapten Kucing. The face never moves. Only the wig panics.',
  },
};

export const PICTURES = {
  show: (name: string) => say({ id: `Tayangan ${name}`, en: `The show ${name}` }),
  theme: (name: string) => say({ id: `Tema ${name}`, en: `The theme ${name}` }),
} as const;

export function describeApk(version: string, bytes: number): string {
  const locale = say({ id: 'id-ID', en: 'en-US' });
  const size = `${(bytes / 1_048_576).toLocaleString(locale, { maximumFractionDigits: 1 })} MB`;
  return say({
    id: `Versi ${version}, ${size}. Jalan tanpa internet.`,
    en: `Version ${version}, ${size}. Works offline.`,
  });
}
