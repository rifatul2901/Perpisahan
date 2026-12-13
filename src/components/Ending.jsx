import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { assets, scenes } from '../config/timeline.js'
import { consoleNotes, credits, ending, owner, closingSpeech } from '../config/content.js'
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

  const thanksShown = t >= cfg.thanksDelay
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
  const curtainOpacity = clamp01((t - cfg.creditsDelay) / 2.2)
  // Terima kasih & nama memudar saat kredit mulai bergulir.
  const copyOpacity = 1 - clamp01((t - cfg.creditsDelay) / 1.2)
  // Thanks disembunyikan saat foto penutup muncul (fade out cepat setelah muncul)
  const thanksOpacity = thanksShown ? Math.max(0, 1 - clamp01((t - cfg.thanksDelay) / 1.5)) : 0

  const rise = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 18, filter: 'blur(10px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)' },
      }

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
              duration: reduceMotion ? 0.4 : cfg.photoFadeIn,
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

      {/* Kredit film. Saat prefers-reduced-motion, kredit tidak bergulir:
          tampil diam dan bisa digulir sendiri oleh pengguna. */}
      {creditsShown &&
        (reduceMotion ? (
          <div className={styles.static} style={{ opacity: creditsOpacity }}>
            {creditContent}
          </div>
        ) : (
          <div className={styles.credits} style={{ opacity: creditsOpacity }}>
            <div
              className={styles.roll}
              style={{ '--p': creditsProgress }}
            >
              {creditContent}
            </div>
          </div>
        ))}

      <div className={styles.copy} style={{ opacity: copyOpacity }}>
        {thanksShown && thanksOpacity > 0 && (
          <motion.h2
            className={styles.thanks}
            variants={rise}
            initial="hidden"
            animate="show"
            transition={{
              duration: reduceMotion ? 0.4 : 1.5,
              ease: EASE,
            }}
            style={{ opacity: thanksOpacity }}
          >
            {ending.thanks}
          </motion.h2>
        )}

        {nameShown && (
          <motion.p
            className={styles.name}
            variants={rise}
            initial="hidden"
            animate="show"
            transition={{
              duration: reduceMotion ? 0.4 : 1.2,
              ease: EASE,
            }}
          >
            {owner.name}
          </motion.p>
        )}

        {nameShown && (
          <motion.p
            className={styles.closingSpeech}
            variants={rise}
            initial="hidden"
            animate="show"
            transition={{
              duration: reduceMotion ? 0.4 : 1.2,
              ease: EASE,
            }}
          >
            {closingSpeech}
          </motion.p>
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
