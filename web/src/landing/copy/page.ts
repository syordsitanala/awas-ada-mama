/**
 * Every word in index.html. vite.config.ts fills them in: Indonesian for `/`, English for `/en`. The link preview of
 * play.html uses the Indonesian ones.
 */

export type Language = 'id' | 'en';
export type Words = Readonly<Record<Language, string>>;

/** By the name between the braces in index.html. The words may use {{name}} themselves, but no straight double quotes. */
export const PAGE_WORDS = {
  lang: { id: 'id', en: 'en' },
  path: { id: '/', en: '/en' },
  locale: { id: 'id_ID', en: 'en_US' },
  title: { id: '{{name}} Game nonton kartun diam-diam', en: '{{name}} A game about secret cartoons' },
  description: {
    id: 'Disuruh ngerjain PR, padahal Kapten Kucing lagi tayang. Nonton diam-diam, ganti saluran sebelum Mama buka pintu. Gratis di browser dan Android.',
    en: 'You should be doing homework, but Kapten Kucing is on. Watch in secret and switch channels before Mama opens the door. Free in your browser and on Android.',
  },
  shareText: {
    id: 'Nonton Kapten Kucing diam-diam. Ganti saluran sebelum Mama buka pintu.',
    en: 'Watch cartoons in secret. Switch channels before Mama opens the door.',
  },
  shareImage: {
    id: 'Mama angkat sandal di samping TV, si anak pegang remote dan pura-pura nggak tahu.',
    en: 'Mama raises her sandal next to the TV. The kid holds the remote and plays innocent.',
  },

  otherLang: { id: 'en', en: 'id' },
  otherPath: { id: '/en', en: '/' },
  otherLanguage: { id: 'English', en: 'Bahasa Indonesia' },

  pitch: {
    id: 'Nonton Kapten Kucing diam-diam. Ganti saluran sebelum Mama buka pintu.',
    en: 'That’s Indonesian for “watch out, Mom’s here!” Sneak in some cartoons, and switch channels before she opens the door.',
  },
  play: { id: 'Main Sekarang', en: 'Play Now' },
  download: { id: 'Download APK', en: 'Download APK' },
  heroScreen: {
    id: 'Cuplikan permainan: si anak nonton TV, Mama sesekali buka pintu.',
    en: 'The game playing by itself: the kid watches TV, and Mama opens the door now and then.',
  },

  steps: { id: 'Cara main', en: 'How to play' },
  stepsLead: {
    id: 'Satu tombol, tiga langkah.',
    en: 'One button, three steps. The game speaks Indonesian, but you won’t need a dictionary.',
  },
  watch: { id: 'Nonton', en: 'Watch' },
  watchText: {
    id: 'Pindah ke Kapten Kucing. Makin lama bertahan, Seru naik makin cepat.',
    en: 'Tune in to Kapten Kucing. The longer you stay, the faster your fun (“Seru”) fills up.',
  },
  watchPicture: { id: 'Si anak kegirangan nonton Kapten Kucing.', en: 'The kid is thrilled to watch Kapten Kucing.' },
  listen: { id: 'Pasang kuping', en: 'Listen' },
  listenText: {
    id: 'TAP! TAP! Itu langkah Mama. Intip juga bayangan kaki di bawah pintu.',
    en: 'TAP! TAP! That’s Mama. Keep an eye on the gap under the door too: you can see her feet.',
  },
  listenPicture: {
    id: 'Bayangan kaki Mama muncul di bawah pintu.',
    en: 'The shadow of Mama’s feet shows up under the door.',
  },
  back: { id: 'Balik tepat waktu', en: 'Switch back in time' },
  backText: {
    id: 'Ganti ke Kelas Pak Rumus sebelum pintu kebuka. Telat sedikit, nyawa melayang.',
    en: 'Flip to math class, Kelas Pak Rumus, before the door opens. A moment too late costs you a life.',
  },
  backPicture: {
    id: 'Mama buka pintu, si anak sudah pura-pura belajar.',
    en: 'Mama opens the door. The kid already pretends to study.',
  },

  channels: { id: 'Saluran TV', en: 'What’s on TV' },
  channelsLead: {
    id: 'Tiap malam ada lima saluran, urutannya diacak. Kapten Kucing dan Kelas Pak Rumus selalu tayang, sisanya gantian.',
    en: 'Five channels every night, in random order. Kapten Kucing and Kelas Pak Rumus are always on. The rest take turns.',
  },

  themes: { id: 'Empat tema', en: 'Four themes' },
  themesLead: {
    id: 'Mamanya sama galak, dunianya beda. Ganti kapan aja di menu.',
    en: 'Four different worlds, and Mama is just as strict in all of them. Change it any time in the menu.',
  },

  where: { id: 'Mau main di mana?', en: 'Where to play?' },
  browser: { id: 'Di browser', en: 'In your browser' },
  browserText: {
    id: 'HP atau laptop, langsung main. Nggak perlu akun.',
    en: 'Phone or laptop, it starts right away. No account needed.',
  },
  android: { id: 'Di Android', en: 'On Android' },
  install: { id: 'Cara pasang', en: 'How to install' },
  installOpen: { id: 'Buka file APK yang sudah ke-download.', en: 'Open the APK file you just downloaded.' },
  installAllow: {
    id: 'Kalau Android minta izin pasang aplikasi dari browser, izinkan.',
    en: 'If Android asks whether your browser may install apps, allow it.',
  },
  installDone: { id: 'Tekan Pasang, lalu buka {{name}}', en: 'Tap Install, then open {{name}}' },

  footer: {
    id: 'Acara ini fiktif. Kemiripan dengan mama siapa pun cuma kebetulan.',
    en: 'This show is fiction. Any resemblance to your own mom is purely coincidental.',
  },
  sections: { id: 'Pindah bagian', en: 'Jump to a section' },
  start: { id: 'Mulai', en: 'Start' },
  get: { id: 'Download', en: 'Download' },
} as const satisfies Record<string, Words>;
