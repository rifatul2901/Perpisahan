import styles from './Portrait.module.css'

// Karakter bergaya potret studio, bukan foto asli. Ciri yang diminta tetap
// dijaga: badan agak besar, tinggi, kacamata, dan hijab.
const FIGURES = {
  big: { dy: 3, rx: 39, ry: 43, shoulder: 1.1 },
  tall: { dy: -9, rx: 32, ry: 40, shoulder: 0.94 },
  man: { dy: 0, rx: 35, ry: 41, shoulder: 1 },
  woman: { dy: 0, rx: 35, ry: 41, shoulder: 1 },
  hijab: { dy: 0, rx: 32, ry: 39, shoulder: 1.02 },
}

function BackHair({ hair }) {
  if (hair === 'bun') {
    return (
      <>
        <circle className={styles.hair} cx="100" cy="26" r="13" />
        <path
          className={styles.hair}
          d="M62 84c0-30 16-46 38-46s38 16 38 46v44c0 20 4 34 9 44-11 4-21 0-26-9-4-8-6-17-6-29H85c0 12-2 21-6 29-5 9-15 13-26 9 5-10 9-24 9-44z"
        />
      </>
    )
  }

  if (hair === 'bob') {
    return (
      <path
        className={styles.hair}
        d="M62 84c0-30 16-46 38-46s38 16 38 46v16c0 14 3 24 8 33-11 5-21 2-26-7-3-6-4-13-4-20H84c0 7-1 14-4 20-5 9-15 12-26 7 5-9 8-19 8-33z"
      />
    )
  }

  if (hair === 'wavy') {
    return (
      <path
        className={styles.hair}
        d="M60 86c0-32 17-48 40-48s40 16 40 48c0 24 4 42 11 56 3 7 6 12 9 16-9 7-19 6-25-3-5-8-7-18-7-30 0-6 1-11 2-16H84c1 5 2 10 2 16 0 12-2 22-7 30-6 9-16 10-25 3 3-4 6-9 9-16 7-14 11-32 11-56z"
      />
    )
  }

  // Rambut panjang menjadi latar wajah.
  return (
    <path
      className={styles.hair}
      d="M60 84c0-31 16-47 40-47s40 16 40 47v40c0 22 5 38 11 50-11 5-22 1-28-9-4-8-6-18-6-30H83c0 12-2 22-6 30-6 10-17 14-28 9 6-12 11-28 11-50z"
    />
  )
}

function FrontHair({ hair }) {
  if (hair === 'bob' || hair === 'wavy') return null

  return (
    <path
      className={styles.hair}
      d="M64 80c0-25 16-40 36-40s36 15 36 40c-9-13-21-19-36-19s-27 6-36 19z"
    />
  )
}

export default function Portrait({ person }) {
  const cfg = FIGURES[person.figure] ?? FIGURES.man
  const isHijab = person.figure === 'hijab'
  const isWoman =
    person.figure === 'woman' || person.figure === 'hijab'

  // Kacamata mengikuti lebar wajah supaya proporsional di semua bentuk.
  const lensW = Math.round(cfg.rx * 0.78)
  const lensH = Math.round(cfg.ry * 0.48)
  const lensY = 84 - Math.round(lensH / 2)

  return (
    <svg
      className={styles.svg}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
    >
      {/* Badan dan kemeja */}
      <g
        transform={`translate(100 0) scale(${cfg.shoulder} 1) translate(-100 0)`}
      >
        <path
          className={styles.shirt}
          d="M14 200c2-35 24-55 55-63l13-3h36l13 3c31 8 53 28 55 63z"
        />
        <path className={styles.collar} d="M78 140l22 21 22-21" />
        <path className={styles.collarLine} d="M100 161v39" />
      </g>

      {/* Leher */}
      <path className={styles.neck} d="M85 104h30v46H85z" />
      <path className={styles.neckShade} d="M85 132c9 6 21 6 30 0" />

      {/* Rambut belakang / hijab */}
      {isHijab ? (
        <path
          className={styles.hijab}
          d="M48 200c-3-44 5-76 17-100 8-16 19-27 35-27s27 11 35 27c12 24 20 56 17 100z"
        />
      ) : (
        <BackHair hair={person.hair} />
      )}

      {/* Wajah */}
      <g transform={`translate(0 ${cfg.dy})`}>
        <ellipse
          className={styles.skin}
          cx="100"
          cy="84"
          rx={cfg.rx}
          ry={cfg.ry}
        />
        <ellipse className={styles.ear} cx="66" cy="88" rx="5" ry="8" />
        <ellipse className={styles.ear} cx="134" cy="88" rx="5" ry="8" />

        {isHijab ? (
          <>
            <path
              className={styles.hijabEdge}
              d="M70 90c0-24 13-40 30-40s30 16 30 40"
            />
            <path
              className={styles.hijabFold}
              d="M72 150c9 12 18 18 28 18s19-6 28-18"
            />
            <path className={styles.hijabFold} d="M70 166c10 9 20 13 30 13s20-4 30-13" />
          </>
        ) : (
          <>
            <FrontHair hair={person.hair} />
            {isWoman && person.hair === 'bun' && (
              <path
                className={styles.hair}
                d="M78 74c0-20 10-32 22-32s22 12 22 32c-6-10-13-14-22-14s-16 4-22 14z"
              />
            )}
          </>
        )}

        {/* Alis, mata, hidung, senyum */}
        <path className={styles.brow} d="M79 75c4-3 9-3 13 0M108 75c4-3 9-3 13 0" />
        <circle className={styles.eye} cx="86" cy="84" r="2.2" />
        <circle className={styles.eye} cx="114" cy="84" r="2.2" />
        <path className={styles.nose} d="M100 86v9l-4 3" />
        <path className={styles.smile} d="M91 106c5 4 13 4 18 0" />

        {person.glasses && (
          <g className={styles.glasses}>
            <rect
              x={96 - lensW}
              y={lensY}
              width={lensW}
              height={lensH}
              rx={Math.round(lensH / 3)}
            />
            <rect
              x="104"
              y={lensY}
              width={lensW}
              height={lensH}
              rx={Math.round(lensH / 3)}
            />
            <path d={`M${96 - lensW + 2} ${lensY + lensH / 2}h6`} />
            <path d={`M${96 - lensW} ${lensY + 4}l-7-3`} />
            <path d={`M${104 + lensW} ${lensY + 4}l7-3`} />
          </g>
        )}

        {/* Kilau lembut di satu sisi, seperti cahaya studio */}
        <path
          className={styles.rim}
          d={`M${100 - cfg.rx + 6} ${84 - cfg.ry + 10}c-4 16-2 32 6 46`}
        />
      </g>
    </svg>
  )
}
