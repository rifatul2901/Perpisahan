import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { assets, scenes, videoFitAt } from '../config/timeline.js'
import { consoleNotes } from '../config/content.js'
import styles from './VideoScene.module.css'

const DEFAULT_FIT = 'wide'

const VideoScene = forwardRef(function VideoScene(
  { active, playing, onEnded, onMissing, engine, fadeOut = 1.2 },
  ref,
) {
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  const startedRef = useRef(false)
  const failedRef = useRef(false)
  const reduceMotion = useReducedMotion()

  // Dipanggil sekali dari gesture klik "Oke" agar iOS mengizinkan
  // pemutaran bersuara nanti di detik 137.
  useImperativeHandle(
    ref,
    () => ({
      unlock() {
        const video = videoRef.current
        if (!video) return
        const keepSound = scenes.video.sound === true
        try {
          // Suara video hanya digabung ke AudioContext lagu kalau memang
          // diaktifkan di config. Default: video bisu, lagu tetap aman.
          if (keepSound) engine?.attachMediaElement?.(video)
          video.muted = true
          const attempt = video.play()
          const settle = () => {
            video.pause()
            try {
              video.currentTime = 0
            } catch {
              /* metadata belum siap */
            }
            video.muted = !keepSound
          }
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(settle).catch(() => {
              video.muted = !keepSound
            })
          } else {
            settle()
          }
        } catch {
          video.muted = !keepSound
        }
      },
      reset() {
        const video = videoRef.current
        startedRef.current = false
        if (!video) return
        video.pause()
        try {
          video.currentTime = 0
        } catch {
          /* metadata belum siap */
        }
        if (cardRef.current) cardRef.current.dataset.fit = DEFAULT_FIT
      },
    }),
    [engine],
  )

  // Mulai di detik `scenes.video.start`, ikuti status lagu (pause/play bersama).
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (!active) {
      video.pause()
      return
    }

    if (!startedRef.current) {
      startedRef.current = true
      try {
        video.currentTime = 0
      } catch {
        /* metadata belum siap */
      }
    }

    if (playing && !video.ended && !failedRef.current) {
      // Kalau suara video diaktifkan, pastikan sudah lewat AudioContext yang
      // sama dengan lagu sebelum diputar (urutan ini penting di iOS).
      if (scenes.video.sound === true) engine?.attachMediaElement?.(video)
      const attempt = video.play()
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch((err) => {
          console.warn(
            '[perpisahan] Video tidak bisa diputar:',
            err?.message || err,
          )
        })
      }
    } else {
      video.pause()
    }
  }, [active, playing, engine])

  // Setiap kali video benar-benar mulai bersuara, pastikan AudioContext lagu
  // dalam keadaan berjalan.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    const onPlaying = () => engine?.nudge?.()
    video.addEventListener('playing', onPlaying)
    return () => video.removeEventListener('playing', onPlaying)
  }, [engine])
  useEffect(() => {
    const video = videoRef.current
    if (!video || !active) return
    engine?.attachMediaElement?.(video)
  }, [engine, active])

  // momen.mp4 berisi beberapa klip dengan bentuk berbeda di dalam satu
  // bingkai portrait (lihat scenes.video.framings). Kartu mengikuti bentuk
  // klip aktif supaya isinya selalu penuh, tanpa bilah hitam di dalam kartu.
  // Waktu frame diambil dari video sendiri agar pergantian tepat di potongan.
  useEffect(() => {
    const video = videoRef.current
    const card = cardRef.current
    if (!video || !card) return undefined

    const sync = (seconds = video.currentTime) => {
      const fit = videoFitAt(seconds)
      if (card.dataset.fit !== fit) card.dataset.fit = fit
    }

    sync()

    if (typeof video.requestVideoFrameCallback === 'function') {
      let frameId
      const step = (_now, metadata) => {
        sync(metadata?.mediaTime ?? video.currentTime)
        frameId = video.requestVideoFrameCallback(step)
      }
      frameId = video.requestVideoFrameCallback(step)
      return () => video.cancelVideoFrameCallback?.(frameId)
    }

    const handleTimeUpdate = () => sync()
    video.addEventListener('timeupdate', handleTimeUpdate)
    return () => video.removeEventListener('timeupdate', handleTimeUpdate)
  }, [])

  const crossfade = reduceMotion ? 0.2 : scenes.video.crossfade
  const fadeOutDuration = reduceMotion ? 0.2 : fadeOut

  return (
    <motion.div
      className={styles.scene}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{
        duration: active ? crossfade : fadeOutDuration,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className={styles.glow} />

      <div ref={cardRef} className={styles.card} data-fit={DEFAULT_FIT}>
        <div className={styles.screen}>
          <video
            ref={videoRef}
            className={styles.video}
            src={assets.video}
            preload="auto"
            playsInline
            muted={scenes.video.sound !== true}
            disableRemotePlayback
            disablePictureInPicture
            onEnded={() => {
              if (failedRef.current) return
              onEnded?.()
            }}
            onError={() => {
              if (failedRef.current) return
              failedRef.current = true
              console.warn(consoleNotes.noVideo)
              onMissing?.()
            }}
          />
          <span className={styles.sheen} />
        </div>
      </div>
    </motion.div>
  )
})

export default VideoScene
