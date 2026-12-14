import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { assets, scenes } from '../config/timeline.js'
import { consoleNotes, credits, ending, closingSpeech } from '../config/content.js'
import styles from './Ending.module.css'

const EASE = [0.22, 1, 0.36, 1]
const clamp01 = (value) => Math.min(Math.max(value, 0), 1)

// Scene 3: penutup. Semua kemunculan mengikuti `elapsed` = waktu sejak
// video selesai (dihitung dari audio.currentTime, bukan setTimeout).
export default function Ending({ elapsed, onReplay }) {
  const reduceMotion = useReducedMotion()
  const [photoFailed, setPhotoFailed] = useState(false)

  const cfg = scenes.ending
  const t = Math.max(0, elapsed)

  // Ken Burns: skala tumbuh pelan mengikuti jam lagu.
  const zoom = reduceMotion
    ? 1
    : 1 + (cfg.photoScaleTo - 1) * Math.min(t / cfg.photoZoom, 1)

  // Layar meredup bertahap.
  const dimProgress = Math.min(
    Math.max((t - cfg.dimStart) / cfg.dimDuration, 0),
    1,
  )
  const veilOpacity = dimProgress * cfg.dimMax

  const nameShown = t >= cfg.nameDelay
  const replayShown = t >= cfg.replayDelay

  // Kredit film: muncul tepat setelah nama, lalu bergulir ke atas.
  const creditsShown = t >= cfg.creditsDelay
  const creditsOpacity = clamp01((t - cfg.creditsDelay) / 1.1)
  const creditsProgress = clamp01(
    (t - cfg.creditsDelay) / cfg.creditsRoll,
  )
  // Layar tambahan menggelap saat kredit mulai, supaya teks kredit tenang
  // dibaca di atas foto yang masih samar.
  // Foto diredupkan saat teks penutup tampil, lalu bertambah gelap ketika
  // kredit mulai bergulir.
  const closingDimOpacity =
    clamp01((t - cfg.nameDelay) / cfg.closingDimDuration) * cfg.closingDim
  const curtainOpacity = Math.max(
    closingDimOpacity,
    clamp01((t - cfg.creditsDelay) / 2.2),
  )
  // Terima kasih & nama memudar saat kredit mulai bergulir.
  const copyOpacity = 1 - clamp01((t - cfg.creditsDelay) / 1.2)

  // Durasi tiap paragraf mengikuti jumlah kata, supaya paragraf panjang
  // (misalnya bagian cerita) mendapat waktu baca lebih lama.
  const beats = useMemo(() => {
    let cursor = 0
    return closingSpeech.map((paragraph) => {
      const words = paragraph.trim().split(/\s+/).length
      const duration = Math.max(
        cfg.closingMinBeat,
        words / (cfg.closingWpm / 60),
      )
      const beatStart = cursor
      cursor += duration
      return { paragraph, start: beatStart, duration }
    })
  }, [cfg])

  // Teks penutup muncul bergiliran: satu paragraf fade in, diam sebentar,
  // lalu fade out sebelum paragraf berikutnya masuk.
  const beat = Math.max(0, t - cfg.nameDelay)
  const currentBeat =
    beats.find((b) => beat < b.start + b.duration) ?? beats[beats.length - 1]
  const beatLocal = beat - currentBeat.start
  const closingFadeIn = clamp01(beatLocal / cfg.closingFadeIn)
  const closingFadeOut = clamp01(
    (currentBeat.duration - beatLocal) / cfg.closingFadeOut,
  )
  const closingOpacity = Math.min(closingFadeIn, closingFadeOut)
  const closingShift = reduceMotion ? 0 : (1 - closingFadeIn) * 16

  const creditContent = (
    <>
      <p className={styles.place}>{credits.place}</p>
      <p className={styles.institution}>{credits.institution}</p>
      <p className={styles.period}>{credits.period}</p>

      {credits.blocks.map((block) => (
        <section className={styles.block} key={block.role}>
          <h3 className={styles.role}>{block.role}</h3>
          {block.names.map((person) => (
            <p className={styles.person} key={person}>
              {person}
            </p>
          ))}
        </section>
      ))}

      <section className={styles.block}>
        <h3 className={styles.role}>{credits.musicLabel}</h3>
        <p className={styles.music}>{credits.music}</p>
      </section>

      <p className={styles.closing}>{credits.closing}</p>
      <p className={styles.farewell}>{credits.farewell}</p>
    </>
  )

  return (
    <div className={styles.ending}>
      {!photoFailed && (
        <>
          {/* Salinan foto yang diburamkan mengisi layar, supaya foto utuh
              tetap terlihat tanpa memotong orang di layar portrait. */}
          <div
            className={styles.photoBloom}
            style={{ backgroundImage: `url(${assets.photo})` }}
            aria-hidden="true"
          />
          <motion.img
            className={styles.photo}
            src={assets.photo}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 1.2 : cfg.photoFadeIn,
              ease: EASE,
            }}
            style={{ transform: `scale(${zoom})` }}
            onError={() => {
              console.warn(consoleNotes.noPhoto)
              setPhotoFailed(true)
            }}
          />
        </>
      )}

      <div
        className={styles.veil}
        style={{ opacity: veilOpacity }}
        aria-hidden="true"
      />
      <div
        className={styles.vignette}
        style={{ opacity: 0.35 + dimProgress * 0.6 }}
        aria-hidden="true"
      />
      <div
        className={styles.curtain}
        style={{ opacity: curtainOpacity }}
        aria-hidden="true"
      />

      {/* Kredit film selalu bergulir otomatis, termasuk di HP. */}
      {creditsShown && (
        <div className={styles.credits} style={{ opacity: creditsOpacity }}>
          <div className={styles.roll} style={{ '--p': creditsProgress }}>
            {creditContent}
          </div>
        </div>
      )}

      <div className={styles.copy} style={{ opacity: copyOpacity }}>
        {nameShown && (
          <p
            className={styles.closingSpeech}
            style={{
              opacity: closingOpacity,
              transform: `translateY(${closingShift}px)`,
            }}
          >
            <span className={styles.closingParagraph}>
              {currentBeat.paragraph}
            </span>
          </p>
        )}
      </div>

      <div className={styles.replayWrap}>
        {replayShown && (
          <motion.button
            type="button"
            className={styles.replay}
            onClick={onReplay}
            aria-label={ending.replayAria}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0.3 : 0.9, ease: EASE }}
          >
            {ending.replay}
          </motion.button>
        )}
      </div>
    </div>
  )
}
