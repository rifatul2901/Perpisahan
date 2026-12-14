// Kerangka aplikasi.
// Tahap 5: Gate + audio engine + jam lagu + Scene 1 (ucapan & nama)
// + Scene 2 (video) + Scene 3 (penutup).
// Tidak ada teks di sini: semua teks tinggal di config/content.js.

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Gate from './components/Gate.jsx'
import Message from './components/Message.jsx'
import Names from './components/Names.jsx'
import VideoScene from './components/VideoScene.jsx'
import Ambience from './components/Ambience.jsx'
import Ending from './components/Ending.jsx'
import { useAudioEngine } from './hooks/useAudioEngine.js'
import { useSongClock } from './hooks/useSongClock.js'
import {
  ambienceAt,
  assets,
  audioLevels,
  findCue,
  scenes,
} from './config/timeline.js'
import { messages } from './config/content.js'

export default function App() {
  const { engine, status, start, replay } = useAudioEngine()
  const started = status !== 'idle'

  // Jam utama: audio.currentTime.
  const time = useSongClock(engine, { enabled: started })
  const progress = started ? Math.min(time / scenes.speech.end, 1) : 0

  const videoRef = useRef(null)
  const rampedRef = useRef(false)
  const [endingAt, setEndingAt] = useState(null)
  const [videoMissing, setVideoMissing] = useState(false)

  const endingActive = endingAt !== null
  const elapsed = endingActive ? Math.max(0, time - endingAt) : 0

  // Foto penutup disiapkan sejak awal supaya saat Scene 3 muncul tidak ada
  // jeda/pop di HP saat gambar baru diunduh.
  useEffect(() => {
    const img = new Image()
    img.src = assets.photo
  }, [])

  // Scene 1: satu cue aktif pada satu waktu.
  const activeCue = findCue(time)
  const scene = activeCue
    ? activeCue.kind === 'names'
      ? <Names key={activeCue.id} cue={activeCue} time={time} />
      : <Message key={activeCue.id} text={messages[activeCue.id]} />
    : null

  const videoActive = time >= scenes.video.start && !endingActive

  // Ramp volume lagu 0.35 -> 1.0 antara detik 135 dan 139.
  // Dijadwalkan sekali lewat GainNode, jadi tetap presisi walau frame terlewat.
  useEffect(() => {
    if (!started) return

    if (time < audioLevels.rampStart) {
      rampedRef.current = false
      return
    }
    if (rampedRef.current) return

    rampedRef.current = true
    const remaining = Math.max(
      0.1,
      audioLevels.rampEnd - Math.max(time, audioLevels.rampStart),
    )
    engine.fadeTo(audioLevels.normal, remaining)
  }, [time, started, engine])

  // Scene 2 selesai -> Scene 3 mulai, dihitung dari jam lagu saat `ended`.
  const handleVideoEnded = useCallback(() => {
    setEndingAt((prev) => (prev === null ? engine.getTime() : prev))
  }, [engine])

  // Cadangan: kalau lagu selesai lebih dulu dan video tidak mungkin selesai
  // (aset tidak ada), penutup langsung dimulai. Kalau video masih berjalan,
  // tunggu sampai video selesai supaya tidak terpotong di tengah.
  useEffect(() => {
    if (status !== 'ended' || endingAt !== null) return
    if (videoActive && !videoMissing) return
    setEndingAt(engine.getTime())
  }, [status, endingAt, engine, videoActive, videoMissing])

  // Klik "Oke": mulai lagu dan buka kunci pemutaran video untuk iOS.
  const handleStart = useCallback(() => {
    start()
    videoRef.current?.unlock()
  }, [start])

  // Tombol "Ulangi": semua state kembali ke awal, tanpa melewati gate.
  const handleReplay = useCallback(() => {
    setEndingAt(null)
    videoRef.current?.reset()
    replay()
  }, [replay])

  return (
    <main className="stage" data-status={status} data-ending={endingActive}>
      <div className="stage__glow" aria-hidden="true" />
      <div className="stage__hairline" aria-hidden="true" />

      <div className="stage__progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <VideoScene
        ref={videoRef}
        active={videoActive}
        playing={status === 'playing' || status === 'ended'}
        fadeOut={scenes.ending.videoFadeOut}
        engine={engine}
        onEnded={handleVideoEnded}
        onMissing={() => setVideoMissing(true)}
      />

      {/* Latar mengikuti isi ucapan: kantor, lobi, senja, rumah, pantry,
          meja kerja, atau dinding foto. Meredup saat video mulai. */}
      <AnimatePresence>
        {started && !endingActive && time < scenes.video.start && (
          <Ambience key="ambience" theme={ambienceAt(time)} />
        )}
      </AnimatePresence>

      {/* mode="wait": teks lama selesai memudar sebelum teks baru masuk,
          jadi tidak pernah ada dua teks tumpang tindih. */}
      <AnimatePresence mode="wait">{scene}</AnimatePresence>

      {endingActive && <Ending elapsed={elapsed} onReplay={handleReplay} />}

      <AnimatePresence>
        {status === 'idle' && <Gate key="gate" onStart={handleStart} />}
      </AnimatePresence>
    </main>
  )
}
