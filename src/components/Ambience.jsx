import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import styles from './Ambience.module.css'

const EASE = [0.22, 1, 0.36, 1]
const MOTES = Array.from({ length: 12 }, (_, index) => index)

// Latar Scene 1 yang berubah mengikuti isi ucapan.
// Tiap tema punya geraknya sendiri: lampu berayun, uap naik, tirai bergerak,
// jarum jam berputar, lampu kelap-kelip, dan debu yang melayang.
// Semua hiasan (aria-hidden), tanpa teks, dan tidak menangkap klik.

function Dust() {
  return (
    <div className={styles.dust}>
      {MOTES.map((index) => (
        <i key={index} />
      ))}
    </div>
  )
}

/* --------------------------------------------------------------------------
   Ruang kerja: meja, monitor, lampu gantung, jam dinding.
   -------------------------------------------------------------------------- */
function Office() {
  return (
    <div className={styles.room}>
      <div className={styles.officeWall} />
      <div className={styles.officeBlinds} />

      <div className={styles.lamps}>
        <span
          className={styles.lamp}
          style={{ '--x': '15%', '--drop': '21vh', '--sway': '9s' }}
        />
        <span
          className={styles.lamp}
          style={{ '--x': '85%', '--drop': '13vh', '--sway': '13s' }}
        />
      </div>

      <div className={styles.clock}>
        <i className={styles.clockHour} />
        <i className={styles.clockMinute} />
      </div>

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="officeScreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8c27a" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#e8c27a" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Lantai */}
        <path d="M14 356H1186" strokeOpacity="0.26" />
        <path d="M14 368H1186" strokeOpacity="0.08" />

        {/* Meja kiri */}
        <g strokeOpacity="0.38">
          <path d="M96 306h368" />
          <path d="M112 306v44M448 306v44" />
          <path d="M132 306v30h296v-30" strokeOpacity="0.42" />
        </g>

        {/* Monitor kiri */}
        <g strokeOpacity="0.44">
          <rect x="232" y="196" width="152" height="92" rx="6" />
          <path d="M308 288v12" />
          <path d="M282 300h52" />
        </g>
        <rect
          className={styles.screenGlow}
          x="242"
          y="206"
          width="132"
          height="72"
          rx="3"
          fill="url(#officeScreen)"
        />
        <g strokeOpacity="0.3">
          <path d="M256 224h44M256 238h72M256 252h58" />
        </g>

        {/* Papan tombol, mug, kertas */}
        <rect
          x="252"
          y="291"
          width="112"
          height="11"
          rx="3"
          strokeOpacity="0.26"
        />
        <g strokeOpacity="0.34">
          <path d="M416 286h26v16a7 7 0 0 1-7 7h-12a7 7 0 0 1-7-7z" />
          <path d="M442 291h5a8 8 0 0 1 0 15h-5" />
        </g>
        <path
          className={styles.steam}
          d="M423 280c0-4 4-6 4-10M434 280c0-4 4-6 4-10"
          strokeOpacity="0.32"
        />
        <g strokeOpacity="0.22">
          <rect x="148" y="296" width="62" height="4" rx="1.5" />
          <rect x="154" y="289" width="62" height="4" rx="1.5" />
        </g>

        {/* Kursi */}
        <g strokeOpacity="0.36">
          <path d="M512 306h98" />
          <path d="M522 306v-58a12 12 0 0 1 12-12h52" />
          <path d="M530 306l-10 44M594 306l10 44M560 306v44" />
          <path d="M604 246c12 4 14 16 4 22" strokeOpacity="0.22" />
        </g>

        {/* Meja kanan */}
        <g strokeOpacity="0.38">
          <path d="M704 306h400" />
          <path d="M722 306v44M1086 306v44" />
          <path d="M742 306v30h322v-30" strokeOpacity="0.2" />
        </g>

        {/* Dua monitor */}
        <g strokeOpacity="0.42">
          <rect x="792" y="204" width="118" height="82" rx="5" />
          <rect x="930" y="190" width="140" height="96" rx="5" />
          <path d="M850 286v12M826 300h50" />
          <path d="M998 286v12M974 300h50" />
        </g>
        <rect
          className={styles.screenGlow}
          x="942"
          y="201"
          width="116"
          height="74"
          rx="3"
          fill="url(#officeScreen)"
          style={{ animationDelay: '-3.4s' }}
        />
        <g strokeOpacity="0.28">
          <path d="M804 222h66M804 236h42M944 220h58M944 234h86M944 248h64" />
        </g>

        {/* Berkas & tanaman */}
        <g strokeOpacity="0.26">
          <rect x="752" y="292" width="54" height="5" rx="1.5" />
          <rect x="758" y="285" width="54" height="5" rx="1.5" />
        </g>
        <g strokeOpacity="0.36">
          <path d="M1112 306h64l-8-38h-48z" />
          <path d="M1113 280h62" strokeOpacity="0.2" />
          <path d="M1144 268c0-22 6-38 18-50" />
          <path d="M1144 268c-4-20-14-32-26-40" />
          <path d="M1152 246c10-10 22-12 32-8-6 12-18 16-32 8z" fill="rgba(232,194,122,0.06)" />
          <path d="M1130 240c-12-4-18-14-18-24 12 0 20 8 18 24z" fill="rgba(232,194,122,0.06)" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Lobi: pintu kaca dengan cahaya dari luar, meja resepsionis, tanaman.
   -------------------------------------------------------------------------- */
function Lobby() {
  return (
    <div className={styles.room}>
      <div className={styles.lobbyWall} />

      <div className={styles.doorGlow} />
      <div className={styles.lobbyDoor}>
        <span className={styles.doorHandle} style={{ left: '47%' }} />
        <span className={styles.doorHandle} style={{ left: '53%' }} />
      </div>
      <div className={styles.doorSpill} />

      <div className={styles.downlights}>
        <span className={styles.downlight} style={{ '--x': '26%' }} />
        <span className={styles.downlight} style={{ '--x': '50%' }} />
        <span className={styles.downlight} style={{ '--x': '74%' }} />
      </div>

      <div className={styles.plaque}>
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="38" height="38" rx="4" />
          <path d="M13 32V22M23 32V15M33 32V25" strokeWidth="2.4" />
        </svg>
      </div>

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Lantai & garis ubin */}
        <path d="M14 352H1186" strokeOpacity="0.26" />
        <path d="M14 366H1186" strokeOpacity="0.08" />
        <path d="M120 352l-28 48M360 352l-18 48M840 352l18 48M1080 352l28 48" strokeOpacity="0.08" />

        {/* Meja resepsionis kanan */}
        <g strokeOpacity="0.4">
          <path d="M872 300h250v-44H872z" />
          <path d="M872 256h250" />
          <path d="M900 300v42M1094 300v42" strokeOpacity="0.24" />
          <path d="M902 282h56M902 290h44" strokeOpacity="0.16" />
          <path d="M1002 240v-34a26 26 0 0 1 52 0v34" strokeOpacity="0.26" />
        </g>
        <rect
          x="1009"
          y="212"
          width="38"
          height="24"
          rx="3"
          strokeOpacity="0.3"
          fill="rgba(232,194,122,0.08)"
        />

        {/* Tanaman kiri */}
        <g strokeOpacity="0.36">
          <path d="M150 352h86l-11-52h-64z" />
          <path d="M151 322h84" strokeOpacity="0.2" />
          <path d="M193 300c0-30-8-52-24-70" />
          <path d="M193 300c3-34 13-56 32-72" />
          <path d="M193 300c-2-22 4-40 12-52" />
          <path d="M169 230c-16-8-22-24-16-38 16 2 24 16 16 38z" fill="rgba(232,194,122,0.06)" />
          <path d="M225 228c16-8 22-24 16-38-16 2-24 16-16 38z" fill="rgba(232,194,122,0.06)" />
          <path d="M205 248c8-16 24-20 36-12-6 16-22 22-36 12z" fill="rgba(232,194,122,0.06)" />
        </g>

        {/* Bangku tunggu kiri */}
        <g strokeOpacity="0.3">
          <path d="M344 300h214" />
          <path d="M356 300v40M546 300v40" />
          <path d="M376 300v-34h150v34" />
          <path d="M396 266v-26a10 10 0 0 1 10-10h90a10 10 0 0 1 10 10v26" strokeOpacity="0.24" />
        </g>

        {/* Rak brosur */}
        <g strokeOpacity="0.24">
          <path d="M626 300h72v-30h-72z" />
          <path d="M638 270v-22M686 270v-22" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Senja: jendela lengkung dengan langit oranye, tirai bergerak, meja lampu.
   -------------------------------------------------------------------------- */
function Evening() {
  return (
    <div className={styles.room}>
      <div className={styles.eveningWall} />
      <div className={styles.eveningWindow}>
        <div className={styles.eveningSky} />
        <span className={styles.windowBar} />
      </div>
      <div className={`${styles.curtain} ${styles.curtainLeft}`} />
      <div className={`${styles.curtain} ${styles.curtainRight}`} />
      <div className={styles.eveningShaft} />

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 354H1186" strokeOpacity="0.24" />
        <path d="M14 366H1186" strokeOpacity="0.07" />

        {/* Meja & lampu di bawah jendela */}
        <g strokeOpacity="0.4">
          <path d="M690 310h392" />
          <path d="M708 310v44M1064 310v44" />
          <path d="M730 310v28h316v-28" strokeOpacity="0.2" />
        </g>
        <g strokeOpacity="0.44">
          <path d="M780 310v-52" />
          <path d="M780 258c0-9 6-15 15-18l16-4" />
          <path d="M798 226h30l10 27h-49z" />
          <circle cx="813" cy="255" r="2.2" fill="#ffe2b2" stroke="none" />
        </g>
        <circle
          className={styles.lampGlow}
          cx="813"
          cy="282"
          r="42"
          fill="rgba(255,226,178,0.14)"
          stroke="none"
        />
        <g strokeOpacity="0.3">
          <path d="M880 292h28v16a7 7 0 0 1-7 7h-14a7 7 0 0 1-7-7z" />
          <path d="M908 297h5a7 7 0 0 1 0 14h-5" />
        </g>

        {/* Kursi kosong menghadap jendela */}
        <g strokeOpacity="0.34">
          <path d="M926 340h96" />
          <path d="M936 340v-48a10 10 0 0 1 10-10h52" />
          <path d="M944 340l-8 30M1004 340l8 30M974 340v30" />
        </g>

        {/* Tanaman kecil di meja */}
        <g strokeOpacity="0.3">
          <path d="M1034 310h30l-4-18h-22z" />
          <path d="M1049 292c0-14 4-24 12-32" />
          <path d="M1054 280c8-6 16-8 22-4-4 8-12 10-22 4z" fill="rgba(232,194,122,0.06)" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Rumah: sofa, lampu lantai, jendela malam, tirai, meja kecil.
   -------------------------------------------------------------------------- */
function Home() {
  return (
    <div className={styles.room}>
      <div className={styles.homeWall} />
      <div className={styles.homeWindow}>
        <div className={styles.homeNight} />
        <span className={styles.windowBar} />
      </div>
      <div className={`${styles.curtain} ${styles.curtainRight}`} />

      <div className={styles.homeLamp}>
        <span className={styles.homeLampGlow} />
      </div>

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 352H1186" strokeOpacity="0.22" />
        <path d="M14 364H1186" strokeOpacity="0.06" />

        {/* Karpet */}
        <ellipse cx="600" cy="376" rx="420" ry="22" strokeOpacity="0.1" />

        {/* Sofa */}
        <g strokeOpacity="0.42">
          <path d="M330 338h420" />
          <path d="M348 338v46M732 338v46" />
          <path d="M348 338v-46a14 14 0 0 1 14-14h384a14 14 0 0 1 14 14v46" />
          <path d="M362 292h392" strokeOpacity="0.24" />
          <path d="M362 292v46M754 292v46" strokeOpacity="0.3" />
          <path d="M508 324v14M630 324v14" strokeOpacity="0.16" />
          <path d="M330 338h20v-52a12 12 0 0 1 12-12h14M750 338h-20v-52a12 12 0 0 0-12-12h-14" strokeOpacity="0.34" />
        </g>

        {/* Bantal */}
        <g strokeOpacity="0.24">
          <path d="M420 280l40-16 12 30-40 16z" />
          <path d="M680 280l-40-16-12 30 40 16z" />
        </g>

        {/* Meja kopi & mug beruap */}
        <g strokeOpacity="0.36">
          <path d="M512 334h176" />
          <path d="M528 334l-8 32M672 334l8 32" />
        </g>
        <g strokeOpacity="0.4">
          <path d="M566 316h26v16a7 7 0 0 1-7 7h-12a7 7 0 0 1-7-7z" />
          <path d="M592 321h5a7 7 0 0 1 0 14h-5" />
        </g>
        <path
          className={styles.steam}
          d="M573 310c0-4 4-6 4-10M584 310c0-4 4-6 4-10"
          strokeOpacity="0.3"
        />

        {/* Buku terbuka di meja */}
        <g strokeOpacity="0.2">
          <path d="M618 330l24-8 30 8-24 8z" />
        </g>

        {/* Bingkai foto keluarga di dinding */}
        <g strokeOpacity="0.3">
          <rect x="196" y="164" width="92" height="70" rx="3" />
          <rect x="206" y="174" width="72" height="50" rx="2" strokeOpacity="0.18" />
          <path d="M214 214l16-14 12 10 18-18 10 12" strokeOpacity="0.2" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Pantry: dispenser, deretan mug, uap, lampu gantung kelap-kelip.
   -------------------------------------------------------------------------- */
function Pantry() {
  return (
    <div className={styles.room}>
      <div className={styles.pantryWall} />
      <div className={styles.pantryShelf} />

      <div className={styles.bulbs}>
        <span className={styles.bulb} style={{ '--x': '12%', '--delay': '0s' }} />
        <span className={styles.bulb} style={{ '--x': '32%', '--delay': '-1.6s' }} />
        <span className={styles.bulb} style={{ '--x': '52%', '--delay': '-0.7s' }} />
        <span className={styles.bulb} style={{ '--x': '72%', '--delay': '-2.4s' }} />
        <span className={styles.bulb} style={{ '--x': '90%', '--delay': '-1.1s' }} />
      </div>

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 356H1186" strokeOpacity="0.24" />
        <path d="M14 368H1186" strokeOpacity="0.07" />

        {/* Counter */}
        <g strokeOpacity="0.42">
          <path d="M180 292h640" />
          <path d="M196 292v64M804 292v64" />
          <path d="M196 292v-10h608v10" strokeOpacity="0.26" />
          <path d="M228 292v-38h180v38" strokeOpacity="0.18" />
        </g>

        {/* Dispenser air */}
        <g strokeOpacity="0.4">
          <path d="M742 282h84v-30h-84z" />
          <path d="M754 252v-34h60v34" />
          <path d="M772 236h24" strokeOpacity="0.2" />
          <path d="M768 282v10M800 282v10" strokeOpacity="0.2" />
        </g>

        {/* Deretan mug */}
        <g strokeOpacity="0.36">
          <path d="M300 254h20v-24a8 8 0 0 0-8-8h-4a8 8 0 0 0-8 8z" />
          <path d="M320 240h4a6 6 0 0 1 0 12h-4" />
          <path d="M346 254h20v-20a8 8 0 0 0-8-8h-4a8 8 0 0 0-8 8z" />
          <path d="M366 242h4a6 6 0 0 1 0 12h-4" />
          <path d="M392 254h20v-26a8 8 0 0 0-8-8h-4a8 8 0 0 0-8 8z" />
        </g>

        {/* Ketel dengan uap */}
        <g strokeOpacity="0.4">
          <path d="M560 254h64l-6-30h-52z" />
          <path d="M624 236c12 0 16 10 6 16" />
          <path d="M560 240h-10a6 6 0 0 1 0-12" strokeOpacity="0.3" />
          <path d="M592 224v-8" strokeOpacity="0.3" />
        </g>
        <path
          className={`${styles.steam} ${styles.steamTall}`}
          d="M580 214c0-8 6-10 6-18M598 214c0-8 6-10 6-18M590 208c0-6 4-8 4-14"
          strokeOpacity="0.28"
        />

        {/* Toples di rak */}
        <g strokeOpacity="0.24">
          <rect x="252" y="196" width="26" height="34" rx="3" />
          <rect x="288" y="204" width="22" height="26" rx="3" />
          <path d="M244 230h116" />
          <rect x="472" y="200" width="26" height="30" rx="3" />
          <rect x="508" y="196" width="26" height="34" rx="3" />
          <path d="M464 230h116" />
        </g>

        {/* Kursi bar */}
        <g strokeOpacity="0.28">
          <path d="M860 302h72" />
          <path d="M896 302v38M870 340l-8 12M922 340l8 12" />
          <path d="M870 302v-26a10 10 0 0 1 10-10h42" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Dinding foto: bingkai-berbingkai, lampu tali, sorot cahaya yang bergerak.
   -------------------------------------------------------------------------- */
function Gallery() {
  return (
    <div className={styles.room}>
      <div className={styles.galleryWall} />
      <div className={styles.spot} />

      <div className={styles.string}>
        {Array.from({ length: 9 }, (_, index) => (
          <span
            className={styles.bulb}
            key={index}
            style={{
              '--x': `${8 + index * 10.5}%`,
              '--delay': `${-index * 0.7}s`,
            }}
          />
        ))}
      </div>

      <div className={styles.frames}>
        {Array.from({ length: 7 }, (_, index) => (
          <span className={styles.frame} key={index}>
            <i />
          </span>
        ))}
      </div>

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 352H1186" strokeOpacity="0.24" />
        <path d="M14 364H1186" strokeOpacity="0.06" />

        {/* Bangku panjang */}
        <g strokeOpacity="0.36">
          <path d="M430 314h340" />
          <path d="M448 314v38M752 314v38" />
          <path d="M470 314v-30h260v30" strokeOpacity="0.2" />
        </g>

        {/* Tanaman kanan */}
        <g strokeOpacity="0.34">
          <path d="M940 352h84l-10-50h-64z" />
          <path d="M941 322h82" strokeOpacity="0.18" />
          <path d="M982 302c0-30-8-50-24-66" />
          <path d="M982 302c3-30 14-50 30-64" />
          <path d="M960 250c-14-6-20-20-16-34 14 2 22 14 16 34z" fill="rgba(232,194,122,0.06)" />
          <path d="M1010 250c14-6 20-20 16-34-14 2-22 14-16 34z" fill="rgba(232,194,122,0.06)" />
        </g>

        {/* Karpet tipis */}
        <ellipse cx="600" cy="386" rx="380" ry="16" strokeOpacity="0.08" />
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Meja tempat diajari: buku catatan, pensil yang bergerak, lampu belajar.
   -------------------------------------------------------------------------- */
function Desk() {
  return (
    <div className={styles.room}>
      <div className={styles.deskWall} />
      <div className={styles.deskCone} />

      <svg
        className={styles.art}
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="deskScreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8c27a" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#e8c27a" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <path d="M14 336H1186" strokeOpacity="0.24" />
        <path d="M14 350H1186" strokeOpacity="0.06" />

        {/* Monitor di kiri, sebagian keluar bingkai */}
        <g strokeOpacity="0.34">
          <rect x="86" y="112" width="240" height="164" rx="7" />
          <path d="M206 276v20M170 296h72" />
        </g>
        <rect x="98" y="124" width="216" height="140" rx="4" fill="url(#deskScreen)" />

        {/* Buku catatan terbuka */}
        <g strokeOpacity="0.42">
          <path d="M420 330c66-14 120-14 180 0 60-14 114-14 180 0l-8-86c-64-14-118-14-172 0-54-14-108-14-172 0z" />
          <path d="M600 244v86" strokeOpacity="0.24" />
        </g>
        <g strokeOpacity="0.2">
          <path d="M446 264c40-6 76-6 116 0M446 282c40-6 76-6 116 0M446 300c28-4 54-4 82 0" />
          <path d="M638 264c40-6 76-6 116 0M638 282c40-6 76-6 116 0M638 300c20-3 40-3 60 0" />
        </g>

        {/* Pensil yang menulis, lalu terangkat */}
        <g className={styles.pencil}>
          <path d="M648 236l52 30" />
          <path d="M700 266l10 6-6 8-10-6z" fill="rgba(232,194,122,0.16)" />
          <path d="M656 240l-4 10 8-2z" strokeOpacity="0.5" />
        </g>

        {/* Mug beruap */}
        <g strokeOpacity="0.4">
          <path d="M902 300h34v22a9 9 0 0 1-9 9h-16a9 9 0 0 1-9-9z" />
          <path d="M936 306h6a9 9 0 0 1 0 18h-6" />
        </g>
        <path
          className={styles.steam}
          d="M912 290c0-5 5-7 5-12M926 290c0-5 5-7 5-12"
          strokeOpacity="0.3"
        />

        {/* Papan tombol di bawah */}
        <g strokeOpacity="0.22">
          <rect x="120" y="346" width="200" height="34" rx="5" />
          <path d="M140 358h160M140 370h120" />
        </g>

        {/* Sticky notes */}
        <g strokeOpacity="0.26">
          <path d="M980 176h56v56h-56z" fill="rgba(232,194,122,0.06)" />
          <path d="M1046 190h46v46h-46z" fill="rgba(232,194,122,0.04)" />
          <path d="M992 196h32M992 208h24M1056 206h26M1056 218h18" strokeOpacity="0.2" />
        </g>

        {/* Penggaris & pulpen */}
        <g strokeOpacity="0.2">
          <path d="M760 372l150-14" />
          <path d="M320 372l180-10" />
        </g>
      </svg>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Naik motor sore ke kantor: jalan, awan, gedung BPS, motor melintas.
   -------------------------------------------------------------------------- */
/* --------------------------------------------------------------------------
   Lapangan data: matahari, bukit, rumput tertiup angin.
   -------------------------------------------------------------------------- */
/* --------------------------------------------------------------------------
   Barista: percikan kopi, gelas menuang, aroma melayang.
   -------------------------------------------------------------------------- */
/* --------------------------------------------------------------------------
   Trading: pita ticker, grafik naik-turun, candle chart.
   -------------------------------------------------------------------------- */
/* --------------------------------------------------------------------------
   Treat: makanan ringan dan minuman yang mengambang.
   -------------------------------------------------------------------------- */
const THEMES = {
  office: Office,
  lobby: Lobby,
  evening: Evening,
  home: Home,
  pantry: Pantry,
  gallery: Gallery,
  desk: Desk,
}

export default function Ambience({ theme }) {
  const reduceMotion = useReducedMotion()
  const Scene = THEMES[theme] ?? Office

  return (
    <motion.div
      className={styles.ambience}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.25 : 1.3, ease: EASE }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={theme}
          className={styles.scene}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.2 : 1.1, ease: EASE }}
        >
          <Scene />
        </motion.div>
      </AnimatePresence>

      <Dust />
      <div className={styles.veil} />
    </motion.div>
  )
}
