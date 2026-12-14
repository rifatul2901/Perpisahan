# Perpisahan Magang — BPS Provinsi Sulawesi Utara

Website satu halaman yang mengikuti lagu **See You Again**. Semua animasi
mengikuti `audio.currentTime`, jadi teks, video, dan penutup tetap sinkron
walau frame terlewat.

## Menjalankan di lokal

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil statis di dist/
npm run preview  # cek hasil build
```

## Mengganti teks dan waktu

| Yang diubah | File |
| --- | --- |
| Semua teks ucapan, nama, kredit, teks penutup | `src/config/content.js` |
| Cue waktu, delay scene penutup, level volume | `src/config/timeline.js` |

Aset diganti langsung di `public/`:

```
public/audio/see-you-again.mp3
public/video/momen.mp4
public/img/foto-bersama.jpg
```

Kalau aset belum ada, site tetap jalan dengan peringatan di console.

## Deploy ke Vercel

### Cara 1 — drag & drop (tanpa CLI)

1. `npm run build`
2. Buka <https://vercel.com/new>
3. Drag folder `dist` ke halaman itu
4. Selesai — Vercel memberi link `https://<nama>.vercel.app`

### Cara 2 — Vercel CLI

```bash
npm run build
npx vercel login
npx vercel --prod
```

### Cara 3 — hubungkan ke GitHub (auto-deploy)

1. Push project ini ke GitHub
2. Di Vercel: **Add New → Project → Import Git Repository**
3. Setting build yang dipakai Vercel:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Setiap `git push` ke branch utama akan otomatis deploy ulang

`vite.config.js` memakai `base: './'`, jadi build tetap jalan di domain root
Vercel maupun di subfolder.

## Catatan ukuran aset

Video dan audio cukup besar (video ~16 MB, audio ~5 MB). Agar pemutaran
pertama lebih cepat, kompres video ke H.264 720p/1080p dengan bitrate
~2–3 Mbps dan audio ke ~128 kbps sebelum deploy.

`momen.mp4` sengaja disimpan **tanpa track audio** supaya lagu tidak terpotong
di HP (iOS/Android memotong jalur audio lagu ketika video bersuara). Kalau
suatu saat suara asli video dibutuhkan, tambahkan lagi track audionya dan
setel `scenes.video.sound: true` di `src/config/timeline.js` — dengan risiko
lagu hilang di HP.
