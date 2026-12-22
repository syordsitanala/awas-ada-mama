# Awas Ada Mama!

Game arcade 2D satu tombol. Dari satu repo jadi tiga: landing page (`/` bahasa Indonesia, `/en` bahasa Inggris), game web (`/play`), dan APK Android (`/download/awas-ada-mama.apk`). TypeScript, Vite, Canvas 2D, Capacitor 7. Tanpa backend, tanpa framework UI, tanpa CDN. Semua teks yang dilihat pemain berbahasa Indonesia santai, kecuali halaman `/en`; kode, komentar, dan `docs/` berbahasa Inggris.

- `docs/ARCHITECTURE.md`: susunan kode dan alur satu frame.
- `docs/ADD_A_THEME.md`: cara bikin tema baru.
- `README.md`: perintah, APK, dan rilis.

## Cara main

- Pemain adalah anak yang disuruh ngerjain PR tapi mau nonton kartun "Kapten Kucing".
- Ada 5 saluran TV tiap malam, urutannya diacak. Dua selalu ada: Kelas Pak Rumus (PR naik) dan Kapten Kucing (meter Seru naik). Tiga lagi dipilih acak dari Menantu Tertukar, Pendekar Naga, Pocong Curhat, Gosip Tetangga, Semut TV. Tiga ini belum punya efek ke gameplay, cuma beda tayangan, ekspresi si anak, dan komentar Mama.
- Mama datang berkala. Tandanya bunyi langkah dan bayangan kaki di bawah pintu. Mulai malam 4 Mama kadang datang tanpa suara, tandanya cuma bayangan. Kalau pintu kebuka saat TV di Kapten Kucing, pemain ketahuan dan nyawa berkurang (3 nyawa).
- Malam selesai saat PR 100% sebelum jam 21:00. Bintang dihitung dari meter Seru.
- Combo: makin lama bertahan di Kapten Kucing, pengali naik x1, x2, x3. Reset kalau pindah saluran atau ketahuan.
- Adegan Seru: tiap sekitar 9-13 detik, selama 4,5-6 detik Seru naik dobel (bisa sampai x6). HUD menampilkan hitung mundurnya.
- Semua angka ada di `web/src/game/core/config.ts`: `RULES` sama tiap malam, `nightConfig(night)` bikin makin susah.

## Kontrol

Klik, tap, atau Spasi = saluran berikutnya. Panah kiri/kanan = pindah saluran. 1-5 = langsung ke saluran. P atau Esc = jeda. Layar sentuh dapat tombol saluran 1-5 dan jeda, di kanan gambar (di bawah kalau portrait). Di browser HP semuanya layar penuh sejak tap pertama, dan game-nya miring. Pindah halaman selalu mematikan layar penuh, jadi "Main Sekarang" membuka game di dalam frame di atas landing page. Keluar dari layar penuh = jeda. Tombol kembali di APK: main → jeda → menu → keluar. Game jeda sendiri kalau tab atau app ditinggal.

## Perintah

Di `web/`: `npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run art`. Di root: `start-dev.ps1`, `build-apk.ps1`, `deploy-cloudrun.ps1`.

## Aturan

1. `core/` murni: cuma import sesama core, tanpa DOM, `Date`, atau `Math.random` (RNG disuntik). Core kenal peran saluran (`study`, `fun`, `filler`), bukan nama acara.
2. Tema cuma baca state dan menggambar. Suara, toast, dan getar bereaksi ke `GameEvent`.
3. `landing/` boleh pakai kode gambar tema dan `platform/fullscreen.ts`. `game/` nggak pernah import `landing/`.
4. `main.ts` satu-satunya tempat modul dirangkai. Satu file satu tugas, usahakan di bawah 300 baris. Jangan bikin abstraksi yang belum dipakai.
5. Latar dilukis sekali di `prepare()`, bukan tiap frame.
6. Teks game ada di `web/src/game/content/`. Teks landing page ada di `web/src/landing/copy/`, tiap teks ditulis dalam `id` dan `en`. `web/index.html` cuma kerangkanya, dan `web/en.html` diisi otomatis dari situ.
7. Nama, slug, app id, service, dan region cuma di `web/brand.json`; versi di `web/package.json`. Habis ganti nama atau gambar chibi, jalankan `npm run art`.

Aturan 1-3 dijaga ESLint.

## Tema

- Chibi (`themes/chibi`) selalu jadi tema awal. Pasar Malam (`themes/ghibli`), Mungil (`themes/mungil`), dan Oren (`themes/oren`) dimuat waktu dipilih di menu.
- `ghibli` cuma id internal. Jangan sampai muncul di UI, landing page, URL, nama file hasil build, atau halaman toko. Build menggantinya jadi `pasarmalam`.
- Semua tokoh, bangunan, dan adegan orisinal. Jangan pakai atau meniru karakter milik studio lain, dan jangan menjiplak cuplikan film.
- Pasar Malam: bianglala di jendela adalah jam. Posisinya menunjukkan sisa waktu sampai 21:00.
- Mungil diminta sebagai "tema Chiikawa". Yang diambil cuma gayanya: kecil, garis pensil gemetar, warna pastel, gampang nangis. Tokohnya keluarga trenggiling orisinal. Nama dan karakter Chiikawa jangan pernah dipakai di mana pun yang dilihat pemain, termasuk halaman toko.
- Mungil: bulan di jendela dan siput di HUD adalah jam. Bulannya makin ngantuk menjelang 21:00.
- Oren: satu kucing oren gendut main semua peran, tinggal ganti wig dan baju. Mukanya selalu datar. Yang berakting cuma pupil, kuping, ekor, bulu, dan wig. Cuma Mama yang boleh mendesis, waktu marah. Semuanya difilmkan kelewat serius, kayak film bioskop.
- Oren: tangan kucing di jendela dan di HUD adalah jam. Dia pelan-pelan nyenggol gelas es teh, sampai ujungnya jam 21:00.
- Ide Oren datang dari tiga foto kucing. Fotonya jangan masuk repo atau ikut rilis, dan kostum Dora the Explorer di foto ketiga jangan ditiru.

## Rilis

- Alamatnya https://awasadamama.syordsitanala.com. Jalan di Cloud Run, project `awas-ada-mama`, region Singapura karena Jakarta nggak bisa pasang domain sendiri. DNS-nya di Netlify.
- Jangan deploy, push, atau bikin resource cloud kalau nggak diminta.
- `deploy-cloudrun.ps1 -ProjectId awas-ada-mama -Domain awasadamama.syordsitanala.com` jalan dari cek sampai live. `-BuildOnly` berhenti sebelum nyentuh Google Cloud.
- APK rilis butuh `web/android/keystore.properties`. Tanpa itu hasilnya APK debug, dengan peringatan.
- Kunci tanda tangannya di `~/keystores/awas-ada-mama/`, sengaja di luar repo biar nggak ikut kehapus. Jangan pernah bikin kunci baru atau commit kuncinya: HP cuma mau masang update yang kuncinya sama.

## Rencana

1. Rilis APK bertanda tangan. Kuncinya udah ada, tapi APK di situs masih debug.
2. Iklan asli di APK lewat `platform/ads.ts`, di antara malam atau sebagai "tonton iklan buat lanjut". Jangan ada elemen iklan palsu di dalam gameplay.

## Ide ekspansi yang belum dikerjakan

- Saluran `filler` punya fungsi (misalnya Mama ikut duduk nonton kalau TV lagi di Menantu Tertukar).
- Anggota keluarga lain (adik tukang ngadu, Bapak, kucing).
- Kejadian khas Indonesia (mati lampu, tukang nasi goreng lewat, hujan deras).
- Mode cerita seminggu dengan rapor.

## Catatan teknis

- `tests/traces.test.ts` memutar ulang permainan yang direkam dari prototipe satu file. Tes ini gagal begitu angka atau urutan aturan berubah. Kalau perubahannya memang disengaja, hapus tes itu beserta `tests/fixtures/`.
- Bonus PR 1,9x waktu Mama berdiri lama nggak pernah aktif di prototipe, karena kodenya mengecek state yang nggak ada. Jadi nggak dibawa ke `core/`. Kalau mau dihidupkan: `mom.phase === 'peek' && mom.stay` di `core/step.ts`.
- Skor terbaik disimpan di `localStorage` dengan kunci `<slug>:best`, jadi hilang kalau slug diganti.
- Folder `josh konsep */` berisi cuplikan film buat bahan belajar. Di-ignore git, jangan pernah di-commit, dijiplak, atau ikut rilis.
