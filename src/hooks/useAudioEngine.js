// Pembungkus React untuk src/audio/engine.js.
// Menyediakan status, start dari gesture, dan jeda otomatis saat tab disembunyikan.

import { useCallback, useEffect, useRef, useState } from 'react'
import { createAudioEngine } from '../audio/engine.js'

export function useAudioEngine() {
  const engineRef = useRef(null)
  if (!engineRef.current) engineRef.current = createAudioEngine()
  const engine = engineRef.current

  const [status, setStatus] = useState('idle')
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    engine.preload()

    const unsubscribe = engine.subscribe((type, detail) => {
      if (type === 'status') setStatus(detail)
      if (type === 'missing') setMissing(Boolean(detail))
    })

    return unsubscribe
  }, [engine])

  // Tab disembunyikan / lagu dijeda sistem: hentikan juga, lanjut bersama saat kembali.
  useEffect(() => {
    let pausedBySystem = false

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (engine.status === 'playing') {
          pausedBySystem = true
          engine.pause()
        }
      } else if (pausedBySystem) {
        pausedBySystem = false
        engine.resume()
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [engine])

  // Sentuhan/klik apa pun dipakai untuk menghidupkan lagi audio yang
  // ditangguhkan sistem (iOS hanya mengizinkan resume dari gesture).
  useEffect(() => {
    const revive = () => engine.nudge?.()
    const events = ['pointerdown', 'touchend', 'keydown']
    for (const name of events) {
      window.addEventListener(name, revive, { passive: true })
    }
    return () => {
      for (const name of events) window.removeEventListener(name, revive)
    }
  }, [engine])

  const start = useCallback(() => {
    engine.start()
  }, [engine])

  const replay = useCallback(() => {
    engine.replay()
  }, [engine])

  // Hanya saat `npm run dev`: memudahkan penyetelan level/posisi lagu.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined
    window.__perpisahan = engine
    return () => {
      delete window.__perpisahan
    }
  }, [engine])

  return { engine, status, missing, start, replay }
}
