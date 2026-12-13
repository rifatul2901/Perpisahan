# AGENTS.md

Proyek: website perpisahan magang (satu halaman, sinematik, mengikuti lagu). Spesifikasi lengkap ada di `SPEC.md`. Baca `SPEC.md` sebelum mengerjakan apa pun.

## Stack
- React + Vite, Framer Motion, CSS biasa / CSS Modules.
- Tanpa router, tanpa backend, tanpa library UI berat.
- Output build statis di `dist/` untuk Vercel atau Netlify.

## Struktur folder
```
public/
  audio/see-you-again.mp3
  video/momen.mp4
  img/foto-bersama.jpg
src/
  config/timeline.js   # semua cue waktu (detik) dan level volume
  config/content.js    # semua teks ucapan, nama, nama pemilik
  components/          # Gate, Message, Names, VideoScene, Ending, Particles, Grain
  hooks/useSongClock.js
  App.jsx
  main.jsx
  styles/
```

## Aturan wajib
1. **Jam utama adalah `audio.currentTime`.** Jangan sinkronisasi dengan `setTimeout` atau `setInterval`.
2. **Volume lagu lewat Web Audio API (`GainNode`)**, bukan `audio.volume` (diabaikan di iOS).
3. Semua teks ada di `config/content.js`, semua waktu di `config/timeline.js`. Jangan hardcode di komponen.
4. **Jangan mengubah isi teks ucapan** kecuali diminta. Jangan menampilkan lirik lagu.
5. Video: `playsInline`, `preload="auto"`, `object-fit: contain`, tidak di-crop. Panjangnya diambil dari `video.duration`.
6. Musik hanya mulai setelah klik tombol "Oke" (kebijakan autoplay browser).
7. Harus nyaman di HP portrait dan komputer. Uji lebar 360px dan 1440px.
8. Animasi halus, easing lembut, hormati `prefers-reduced-motion`. Hemat partikel di layar kecil.
9. Jika aset belum ada, pakai placeholder dan jangan crash.
10. Teks antarmuka dan ucapan memakai Bahasa Indonesia, kecuali layar Gate (bahasa Inggris).

## Cara kerja
- Buat rencana singkat dulu, lalu bangun **bertahap**, dan berhenti di setiap akhir tahap agar bisa dicek:
  1. Scaffold Vite + React, struktur folder, file config, tema gelap.
  2. Gate + audio engine (GainNode) + `useSongClock`.
  3. Scene 1: teks mengikuti cue, daftar 11 nama.
  4. Scene 2: video di detik 137 + ramp volume.
  5. Scene 3: penutup (foto, meredup, terima kasih, tombol Ulangi).
  6. Efek visual (grain, vignette, partikel, glow), polish, uji responsif.
  7. `README.md` berisi langkah menjalankan, mengganti teks/waktu, dan deploy.
- Jalankan `npm run build` setelah tiap tahap besar dan perbaiki error sebelum lanjut.
- Perubahan kecil, rapi, tanpa refactor besar yang tidak diminta.

## Perintah
- `npm install`
- `npm run dev`
- `npm run build`
