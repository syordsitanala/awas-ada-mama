# Ganti Saluran! (nama sementara)

Game arcade 2D satu layar dalam satu file: `index.html` (HTML + CSS + JS, canvas 960x540, tanpa dependency, tanpa build step). Semua teks di game berbahasa Indonesia santai.

## Cara main

- Pemain adalah anak yang disuruh ngerjain PR tapi mau nonton kartun "Kapten Kucing".
- Ada 5 saluran TV tiap malam, urutannya diacak. Dua selalu ada: Kelas Pak Rumus (PR naik) dan Kapten Kucing (meter Seru naik). Tiga lagi dipilih acak dari `FILL`: Menantu Tertukar, Pendekar Naga, Pocong Curhat, Gosip Tetangga, Semut TV. Saluran `FILL` belum punya efek ke gameplay, cuma beda tayangan, ekspresi si anak, dan komentar Mama.
- Gaya visual: lukisan ala film animasi pedesaan (rumah kayu, sawah, awan kumulus, cahaya hangat), digambar penuh di canvas. Latar dilukis sekali ke sprite saat load (`buildSprites`, `getLand`), tokoh digambar tiap frame (`face`, `drawKid`, `drawMom`), tayangan TV ada di `SCR`. Langit di jendela berubah dari senja ke malam mengikuti jam.
- Semua tokoh orisinal. Jangan pakai atau meniru karakter milik studio lain.
- Font Zen Maru Gothic dan Kaisei Decol dari Google Fonts, perlu dibundel lokal buat APK offline.
- Mama datang berkala. Tandanya bunyi langkah dan bayangan kaki di bawah pintu. Kalau pintu kebuka saat TV di Kapten Kucing, pemain ketahuan dan nyawa berkurang (3 nyawa).
- Malam selesai saat PR 100% sebelum jam 21:00. Bintang dihitung dari meter Seru.
- Combo: makin lama bertahan di Kapten Kucing, pengali naik x1, x2, x3. Reset kalau pindah saluran atau ketahuan.
- Adegan Seru: tiap sekitar 9-13 detik, selama 4,5-6 detik Seru naik dobel (bisa sampai x6). HUD menampilkan hitung mundurnya.
- Kesulitan per malam diatur di `cfg(n)`.

## Kontrol

Klik, tap, atau Spasi = saluran berikutnya. Panah kiri/kanan = pindah saluran. 1-5 = langsung ke saluran. P atau Esc = jeda. Di HP ada tombol saluran 1-5 di samping kanan layar (di bawah kalau portrait).

## Rencana

1. Web: sajikan `index.html` lewat container kecil (nginx) di Cloud Run (GCP). `Dockerfile` dan `nginx.conf` sudah ada (menyajikan `tema ghibli/index.html`), belum di-deploy.
2. Deploy otomatis dari GitHub (GitHub Actions) tiap push ke `main`.
3. APK Android: bungkus file yang sama (misalnya Capacitor), layar landscape, build lewat GitHub Actions.
4. Iklan asli dipasang nanti di APK, di antara malam atau sebagai "tonton iklan buat lanjut". Jangan ada elemen iklan palsu di dalam gameplay.

## Ide ekspansi yang belum dikerjakan

- Saluran `FILL` punya fungsi (misalnya Mama ikut duduk nonton kalau TV lagi di Menantu Tertukar).
- Anggota keluarga lain (adik tukang ngadu, Bapak, kucing).
- Kejadian khas Indonesia (mati lampu, tukang nasi goreng lewat, hujan deras).
- Mode cerita seminggu dengan rapor.

## Catatan teknis

- Tombol saluran HP ada di `#chans`, cuma muncul kalau `pointer:coarse`. Tombol jeda di HP belum ada.
- Bonus PR 1,9x aktif saat Mama duduk lama: state `peek` dengan flag `m.stay`.
- Skor terbaik disimpan di `localStorage` dengan kunci `gs_best`.
- Gambar ulang gaya lukisan, tombol saluran HP, dan bonus PR belum dites main.
