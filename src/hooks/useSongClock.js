// Jam utama seluruh animasi: audio.currentTime, dibaca lewat rAF.
// Tidak memakai setTimeout / setInterval.

import { useEffect, useState } from 'react'

// Ambang kecil supaya tidak memicu render ulang saat lagu berhenti.
const TOLERANCE = 0.02

export function useSongClock(engine, { enabled = true } = {}) {
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (!enabled || !engine) return undefined

    let frame = 0
    const tick = () => {
      // Jaga AudioContext tetap hidup (iOS menangguhkannya saat video bersuara).
      engine.nudge?.()
      const next = engine.getTime()
      setTime((prev) => (Math.abs(prev - next) > TOLERANCE ? next : prev))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [engine, enabled])

  return time
}
