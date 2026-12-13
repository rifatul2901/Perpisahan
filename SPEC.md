# SPEC: Website Perpisahan Magang BPS Provinsi Sulut

## 1. Tujuan
Website satu halaman, sinematik, sebagai ucapan terima kasih dari seorang anak magang kepada 11 pegawai Bagian Umum BPS Provinsi Sulawesi Utara. Magang berlangsung 15 Juni sampai 14 Desember 2026 (6 bulan).

Website berjalan **otomatis mengikuti lagu** "See You Again" (Wiz Khalifa ft. Charlie Puth), tanpa scroll. Penonton hanya menekan satu tombol di awal. Dibuka lewat link di HP maupun komputer.

## 2. Aset (diletakkan pemilik di folder `public/`)
| File | Keterangan |
|---|---|
| `public/audio/see-you-again.mp3` | Durasi 3:57 (237 detik) |
| `public/video/momen.mp4` | Sekitar 100 detik, gabungan klip landscape dan portrait dalam satu file, punya suara sendiri, sudah dikompres |
| `public/img/foto-bersama.jpg` | Foto bersama Bagian Umum untuk penutup |

Jika aset belum ada, gunakan placeholder dan jangan error. Tampilkan pesan kecil di console, bukan layar putih.

## 3. Alur (urut)

### Scene 0: Gate (sebelum lagu)
- Layar gelap dengan teks **bahasa Inggris**, misalnya: "Best experienced on a computer, with the sound on." (boleh dirapikan kalimatnya, tetap bahasa Inggris dan singkat).
- Satu tombol bertuliskan **"Oke"**.
- Menekan "Oke" sekaligus: membuat/resume AudioContext, memulai lagu dari detik 0, memulai Scene 1.
- Di HP, teks tetap sebagai saran saja, tombol tetap berfungsi.

### Scene 1: Ucapan (detik 0 sampai 137)
Teks muncul satu per satu mengikuti lagu. Jam utama adalah `audio.currentTime`, bukan `setTimeout`. Volume lagu pelan di fase ini.

Semua cue disimpan di `src/config/timeline.js` agar mudah disetel tanpa mengubah komponen. Waktu di bawah adalah perkiraan awal yang akan disetel pemilik setelah mendengar lagunya.

| Mulai (detik) | Selesai | Teks |
|---|---|---|
| 4 | 11 | Halo, Kakak-kakak dan Bapak di Bagian Umum. |
| 12 | 22 | 15 Juni 2026, saya datang sebagai anak magang yang masih serba bingung. |
| 24 | 36 | 14 Desember 2026. Enam bulan berlalu, dan hari ini saya pamit dengan hati yang penuh. |
| 38 | 50 | Terima kasih sudah menerima saya di BPS Provinsi Sulawesi Utara. Saya bersyukur banget dapat kesempatan ini. |
| 52 | 64 | Terima kasih sudah memperlakukan saya seperti keluarga, bukan sekadar anak magang. |
| 66 | 78 | Kantor ini selalu terasa nyaman. Bukan karena ruangannya, tapi karena orang-orangnya. |
| 80 | 92 | Semuanya baik banget, dan lucu banget. Ada saja yang bikin saya ketawa di sela-sela kerjaan. |
| 94 | 104 | Sampai datang ke kantor itu rasanya seperti pulang. |
| 106 | 124 | "Terima kasih untuk:" lalu 11 nama muncul satu per satu (jeda sekitar 1,4 detik): Pak Wisnu, Kak Ria, Kak Uun, Kak Mustika, Kak Afifah, Pak Steven, Kak Friska, Kak Tian, Kak Insan, Kak Yuan, Kak Alif |
| 125 | 130 | Terima kasih sudah sabar mengajari dan menemani. |
| 131 | 136 | Ini sebagian kecil kenangan kita. |

Aturan teks:
- Jangan menampilkan lirik lagu. Hanya ucapan di atas.
- Tiap teks masuk dengan fade + blur ke tajam + sedikit naik, keluar dengan fade halus. Jangan ada dua teks tumpang tindih.
- Teks ucapan ada di `src/config/content.js` (bukan hardcode di komponen) supaya mudah diedit.

### Scene 2: Video (detik 137 sampai 237)
- Tepat di detik 137 lagu, video mulai diputar (`unmuted`, `playsInline`) dan muncul dengan crossfade sekitar 1 detik. Video harus sudah di-preload sebelum detik 137 agar tidak tersendat.
- Volume lagu naik dari pelan ke normal (1.0) dengan ramp halus sekitar detik 135 sampai 139. Suara asli video tetap menyala. Level volume sudah diatur pemilik dan tidak perlu diubah.
- Video berisi klip landscape dan portrait dalam satu file: tampilkan dengan `object-fit: contain`, jangan di-crop. Latar belakang tetap gelap dengan efek cahaya lembut di sekitar frame.
- Panjang video diambil dari `video.duration`, jangan di-hardcode 100 detik.

### Scene 3: Penutup
Dimulai saat video selesai (`ended`). Cadangan: jika lagu selesai lebih dulu, tunggu video selesai.
1. Video fade out sekitar 1,2 detik.
2. Foto bersama fade in dengan efek zoom pelan (Ken Burns, skala 1.0 ke 1.06 selama sekitar 8 detik).
3. Layar meredup bertahap (overlay gelap + vignette menguat).
4. Muncul teks besar "Terima kasih banyak" lalu di bawahnya nama pemilik (`[NAMA SAYA]`, diisi di `content.js`).
5. Setelah sekitar 4 detik, muncul tombol **"Ulangi"**. Menekannya mengatur ulang semua state, mengembalikan lagu ke detik 0, dan langsung memulai Scene 1 tanpa melewati gate lagi.

## 4. Audio
- Pakai **Web Audio API**: `AudioContext` + `MediaElementAudioSourceNode` + `GainNode` untuk mengatur volume lagu. Alasan: `audio.volume` diabaikan di iOS Safari, jadi ramp volume hanya andal lewat GainNode.
- Level lagu fase ucapan: sekitar 0.35 (bisa disetel di `timeline.js`).
- Jam utama seluruh animasi: `audio.currentTime` dibaca dengan `requestAnimationFrame`.
- Jika tab disembunyikan atau lagu dijeda sistem, hentikan video juga, dan lanjutkan bersama saat kembali.

## 5. Tampilan
- Gelap sinematik. Latar sekitar `#07070b`, aksen hangat keemasan (sekitar `#e8c27a`), teks putih lembut.
- Font: serif elegan untuk teks utama (misalnya Cormorant Garamond atau Playfair Display), sans-serif bersih untuk detail kecil (misalnya Inter). Muat lewat Google Fonts dengan fallback.
- Efek: film grain halus, vignette, partikel debu/cahaya melayang (canvas ringan; jumlah lebih sedikit di HP), cahaya lembut yang bergerak pelan di latar belakang.
- Animasi memakai Framer Motion, easing lembut, tanpa gerakan mendadak atau patah-patah.
- Nama-nama muncul stagger dengan glow tipis.
- Responsif: nyaman di HP (portrait) dan komputer. Teks tidak terpotong, ukuran memakai `clamp()`.
- Hormati `prefers-reduced-motion` dengan mengurangi partikel dan gerakan, tanpa merusak alur.

## 6. Teknis
- React + Vite, Framer Motion, CSS biasa atau CSS Modules. Tanpa router, tanpa backend.
- Build statis (`npm run build`, output `dist/`), siap deploy ke Vercel atau Netlify gratis.
- Jaga performa: jangan menambah library berat, partikel hemat, video bukan file besar.

## 7. Kriteria selesai
- [ ] Gate bahasa Inggris tampil, tombol "Oke" memulai lagu dan alur.
- [ ] Teks tampil sesuai cue dan tidak tumpang tindih.
- [ ] Lagu pelan sebelum 2:17, lalu naik normal saat video mulai di 2:17.
- [ ] Video mulai tepat di 2:17 tanpa tersendat, tidak di-crop, suara asli menyala.
- [ ] Penutup: foto, layar meredup, "Terima kasih banyak" + nama, tombol "Ulangi" berfungsi.
- [ ] Berjalan lancar di Chrome desktop dan HP (Android dan iPhone Safari).
- [ ] `npm run build` sukses tanpa error.
