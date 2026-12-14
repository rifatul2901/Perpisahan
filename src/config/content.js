// Semua teks ada di file ini. Komponen tidak boleh memuat teks sendiri.
// Isi ucapan mengikuti SPEC dan tidak diubah tanpa permintaan pemilik.

export const owner = {
  name: "Rifatul Nabil Azizan",
  note: "Anak magang Bagian Umum",
};

export const gate = {
  hint: "Best experienced on a computer, with the sound on.",
  cta: "Oke",
  ctaAria: "Mulai pemutaran",
};

// Teks ucapan Scene 1, ditampilkan sesuai urutan cue di config/timeline.js.
// Naskah baru dari pemilik (Desember 2026), hanya dipecah per cue.
export const messages = {
  greeting:
    "Halo kakak-kakak dan bapak-bapak dari Bagian Umum, di ruangan tempat saya magang.",
  arrival:
    "Tanggal 15 Juni hari pertama saya magang di kantor BPS, waktu itu masih bingung bingung, tapi suasana di ruangan nyaman, jadi bikin tenang.",
  farewell:
    "Sekarang sudah tanggal 14 Desember, engga sangka ini hari terakhir magang di kantor ini. Engga terasa sudah 6 bulan berjalan, dan hari ini saya pamit dengan hati yang penuh.",
  thanksOffice:
    "Terima kasih banyak sudah menerima saya di BPS Provinsi Sulawesi Utara. Saya sangat bersyukur bisa magang di sini dan ditempatkan di ruangan ini.",
  family:
    "Terima kasih sudah memperlakukan saya dengan sangat baik seperti keluarga sendiri, bukan hanya sekedar anak magang.",
  people:
    "Suasana di kantor juga sangat nyaman, orang-orangnya baik baik banget plus lucu-lucu juga,",
  laugh:
    "selalu ada aja tiap hari yang bikin ketawa, jadi betah terus di kantor dan enggak pernah bikin bosan.",
  spirit: "Tiap hari datang ke kantor selalu senang dan semangat.",
  teach:
    "Terima kasih banyak juga sudah mengajari banyak hal selama saya magang—mulai dari ikut turun lapangan pendataan SE, ikut SHBJ,",
  barista: "diajari jadi barista,",
  trading: "jadi tahu trading walaupun masih sering mc hahaha,",
  gaming: "main mobile legends sampe nyentuh Mythic,",
  more: "dan masih banyak lagi.",
  noRegret:
    "Selama magang di sini selalu senang, enggak ada hal yang bikin kecewa atau apa pun itu. Saya selalu berterima kasih, apalagi selalu ditraktir terus juga.",
  wishes:
    "Semoga kakak-kakak dan bapak-bapak sehat dan sukses terus ke depannya. Sekali lagi terima kasih banyak!",
  namesIntro: "Terima kasih untuk:",
};

// 11 pegawai Bagian Umum. `figure` dipakai untuk menggambar karakter:
// big = badan agak besar, tall = tinggi, woman/hijab/man = bentuk dasar,
// glasses = berkacamata. Urutan = urutan muncul.
export const people = [
  { name: "Pak Wisnu", figure: "big" },
  { name: "Kak Ria", figure: "woman", glasses: true, hair: "long" },
  { name: "Kak Uun", figure: "hijab" },
  { name: "Kak Mustika", figure: "woman", glasses: true, hair: "bun" },
  { name: "Kak Afifah", figure: "woman", glasses: true, hair: "wavy" },
  { name: "Pak Steven", figure: "tall" },
  { name: "Kak Friska", figure: "woman", glasses: true, hair: "bob" },
  { name: "Kak Tian", figure: "man", glasses: true },
  { name: "Kak Insan", figure: "man" },
  { name: "Kak Yuan", figure: "man", glasses: true },
  { name: "Kak Alif", figure: "man", glasses: true },
];

export const ending = {
  thanks: "Terima kasih banyak",
  replay: "Ulangi",
  replayAria: "Putar ulang dari awal",
};

// Kredit penutup bergaya kredit film, bergulir dari bawah ke atas.
//tes
export const credits = {
  place: "Bagian Umum",
  institution: "Badan Pusat Statistik Provinsi Sulawesi Utara",
  period: "15 Juni – 14 Desember 2026",
  blocks: [
    {
      role: "Tim Keuangan",
      names: ["Pak Wisnu", "Kak Ria", "Kak Afifah", "Kak Mustika", "Kak Uun"],
    },
    {
      role: "Tim PBJ",
      names: ["Pak Steven", "Kak Friska"],
    },
    {
      role: "Tim Perencanaan",
      names: ["Kak Tian", "Kak Insan", "Kak Yuan", "Kak Alif"],
    },
    {
      role: "Magang",
      names: ["Rifatul Nabil"],
    },
  ],
  musicLabel: "Musik",
  music: "See You Again — Wiz Khalifa ft. Charlie Puth",
  closing: "Terima kasih sudah menjadi bagian dari enam bulan ini.",
  farewell: "Sampai jumpa lagi",
};

// Pesan kecil di console kalau aset belum ada (bukan pesan di layar).
export const consoleNotes = {
  noAudio:
    "[perpisahan] Audio tidak ditemukan di public/audio/see-you-again.mp3 — alur tetap berjalan tanpa lagu.",
  noVideo:
    "[perpisahan] Video tidak ditemukan di public/video/momen.mp4 — Scene 2 dilewati.",
  noPhoto:
    "[perpisahan] Foto tidak ditemukan di public/img/foto-bersama.jpg — penutup tampil tanpa foto.",
};

// Teks pamit akhir yang muncul saat video selesai & foto penutup tampil.
// Dipecah per paragraf agar mudah dibaca. Kata-katanya tidak diubah,
// hanya spasi tanda baca yang dirapikan.
export const closingSpeech = [
  'Sebelum saya benar-benar pamit, saya mau bilang sesuatu. Enam bulan ini jadi masa paling berkesan buat saya, dan itu semua karena kakak-kakak dan bapak-bapak.',
  'Saya datang bawa banyak bingung dan masih banyak yang belum bisa, tapi kalian enggak pernah bikin saya merasa sendirian. Selalu ada yang nanya "udah makan bil?", "belum pulang bil?", selalu ada yang mau ngajarin lagi walaupun saya nanyanya itu-itu aja, dan selalu ada yang bikin ketawa dengan ke asikan di ruangan.',
  'Saya juga mau minta maaf kalau selama magang ada salah kata, ada kerjaan yang kurang rapi, atau ada kelakuan saya yang bikin repot. Terima kasih sudah selalu sabar dan enggak pernah marah.',
  'Semoga kakak-kakak dan bapak-bapak selalu diberi kesehatan, rezeki yang lancar, dan keluarga yang selalu bahagia. Semoga pekerjaannya dimudahkan, karier makin naik, dan semua yang lagi diusahakan satu per satu tercapai.',
  'Semoga ruangan ini terus jadi tempat yang hangat dan ramai tawa, kayak yang saya rasain selama ini. Mungkin besok saya sudah enggak duduk di meja itu lagi, tapi kenangan di sini bakal saya bawa ke mana-mana.',
];
