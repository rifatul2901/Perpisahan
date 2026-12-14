// Semua waktu dalam detik mengikuti audio.currentTime.
// Setel di sini, jangan di komponen.

// Level volume lagu lewat GainNode (0 = senyap, 1 = normal).
export const audioLevels = {
  speech: 0.35, // pelan selama ucapan (Scene 1)
  normal: 1.0, // normal saat video (Scene 2)
  rampStart: 135, // mulai naik
  rampEnd: 139, // selesai naik
}

// Batas besar antar-scene.
export const scenes = {
  speech: { start: 0, end: 137 },
  video: {
    start: 137,
    crossfade: 1.0,
    // Suara asli video. Di HP (terutama iOS) video bersuara memotong jalur
    // audio lagu, jadi video sengaja disimpan tanpa track audio sama sekali
    // (momen.mp4 sudah dibisukan permanen). Biarkan `false`.
    sound: false,
    // momen.mp4 adalah satu bingkai portrait 1080x1920 yang di dalamnya
    // bergantian klip dengan tiga bentuk isi berbeda (hasil deteksi tepi):
    //   0,00–27,5 dtk : 1072x608   landscape 16:9
    //  27,5 –35,0 dtk  : 1072x1920  portrait 9:16
    //  35,0 –38,7 dtk  : 1072x800   landscape 4:3
    //  38,7 –60,1 dtk  : 1072x608   landscape 16:9
    // Kartu video mengikuti bentuk klip yang sedang tampil supaya isinya
    // selalu penuh tanpa bilah hitam. Batas diletakkan di tengah dua frame
    // agar pergantian tepat di potongan klip.
    framings: [
      { until: 27.515, fit: 'wide' },
      { until: 35.05, fit: 'tall' },
      { until: 38.75, fit: 'mid' },
      { until: Infinity, fit: 'wide' },
    ],
  },
  // Semua angka di sini relatif terhadap detik saat video selesai (ended).
  // Video 60 dtk mulai 137 -> ending mulai sekitar 197, lagu habis 237,
  // jadi penutup sengaja dibuat panjang agar mengisi sisa lagu.
  ending: {
    videoFadeOut: 1.2, // video memudar
    photoFadeIn: 2.4, // foto bersama muncul
    photoZoom: 22, // Ken Burns, skala 1.0 -> 1.06
    photoScaleTo: 1.06,
    dimStart: 1.2, // layar mulai meredup
    dimDuration: 9,
    dimMax: 0.82, // opasitas lapisan gelap maksimum
    nameDelay: 0.8, // nama pemilik + closing speech (langsung saat foto penutup muncul)
    // Foto diredupkan saat teks panjang tampil, seperti saat kredit mau mulai.
    closingDim: 0.62,
    closingDimDuration: 1.2,
    // Teks penutup tampil satu paragraf per giliran (bukan sekaligus) supaya
    // di HP tidak menumpuk dan hurufnya bisa lebih besar. Durasi tiap
    // paragraf mengikuti jumlah kata (closingWpm = kata per menit).
    closingWpm: 220,
    closingMinBeat: 5, // detik minimum per paragraf
    closingFadeIn: 0.9, // detik, fade in tiap paragraf
    closingFadeOut: 0.9, // detik, fade out sebelum paragraf berikutnya
    // Kredit bergaya film mulai bergulir setelah closing speech selesai dibaca,
    // lalu tombol "Ulangi" muncul sebelum lagu habis.
    creditsDelay: 48,
    creditsRoll: 8,
    replayDelay: 56, // tombol "Ulangi"
  },
}

// Latar Scene 1 mengikuti isi ucapan: satu tema per cue.
// office  = ruang kerja Bagian Umum
// ride    = perjalanan naik motor ke kantor
// lobby   = pintu masuk / lobi kantor
// evening = kantor saat senja, waktu pamit
// home    = ruang keluarga (dibahas seperti keluarga sendiri)
// pantry  = sudut pantry tempat bercanda
// field   = turun lapangan pendataan
// barista = meja kopi tempat diajari jadi barista
// trading = layar trading
// gaming  = ponsel untuk main mobile legends
// treat   = meja penuh traktiran
// gallery = dinding foto & kenangan
// desk    = meja tempat diajari
export const ambience = {
  greeting: 'office',
  arrival: 'ride',
  farewell: 'evening',
  thanksOffice: 'lobby',
  family: 'home',
  people: 'pantry',
  laugh: 'pantry',
  spirit: 'office',
  teach: 'field',
  barista: 'barista',
  trading: 'trading',
  gaming: 'gaming',
  more: 'office',
  noRegret: 'treat',
  wishes: 'gallery',
  namesIntro: 'gallery',
}

// Tema yang berlaku pada detik `time`; di antara cue, tema terakhir dipertahankan
// supaya latar tidak berkedip balik ke tema awal.
export function ambienceAt(time) {
  let theme = 'office'
  for (const cue of cues) {
    if (time < cue.start) break
    theme = ambience[cue.id] ?? theme
  }
  return theme
}

// Durasi gerak teks Scene 1.
export const textMotion = {
  enter: 0.75, // fade + blur -> tajam + naik
  exit: 0.55, // fade keluar halus
  stagger: 0.12, // jeda kecil untuk baris-baris pendek
}

// Cue Scene 1. Urutan array = urutan tampil.
// Tiap kegiatan punya cue sendiri supaya latarnya bisa berganti: perjalanan,
// lapangan, barista, trading, dan games. Setelah doa penutup, daftar nama,
// lalu video langsung mulai di detik 137. kind 'names' menampilkan intro +
// 11 kartu karakter dengan jeda `stagger` detik.
export const cues = [
  { id: 'greeting', start: 3.5, end: 10 },
  { id: 'arrival', start: 10.7, end: 19.5 },
  { id: 'farewell', start: 20.2, end: 31 },
  { id: 'thanksOffice', start: 31.7, end: 41 },
  { id: 'family', start: 41.7, end: 47.7 },
  { id: 'people', start: 48.4, end: 53.5 },
  { id: 'laugh', start: 54.2, end: 60.5 },
  { id: 'spirit', start: 61.2, end: 65.2 },
  { id: 'teach', start: 65.9, end: 76.5 },
  { id: 'barista', start: 77.2, end: 83.5 },
  { id: 'trading', start: 84.2, end: 90.8 },
  { id: 'gaming', start: 91.5, end: 97.5 },
  { id: 'more', start: 98.2, end: 103 },
  { id: 'noRegret', start: 103.7, end: 113.5 },
  { id: 'wishes', start: 114.2, end: 120.5 },
  {
    id: 'namesIntro',
    start: 121.2,
    end: 136.2,
    kind: 'names',
    introDelay: 0.8, // jeda sebelum kartu pertama muncul
    stagger: 1.3, // jeda antar kartu
  },
]

// Cue yang aktif pada detik `time` (null jika di antara cue).
export function findCue(time) {
  for (const cue of cues) {
    if (time >= cue.start && time < cue.end) return cue
  }
  return null
}

// Bentuk isi video pada detik `seconds` (lihat scenes.video.framings).
export function videoFitAt(seconds) {
  for (const framing of scenes.video.framings) {
    if (seconds < framing.until) return framing.fit
  }
  return 'wide'
}


// Aset dan nama file.
export const assets = {
  audio: './audio/see-you-again.mp3',
  video: './video/momen.mp4',
  photo: './img/foto-bersama.jpg',
  audioDuration: 237, // perkiraan awal, jam asli tetap audio.currentTime
}
