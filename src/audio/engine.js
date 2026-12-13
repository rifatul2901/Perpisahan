// Engine audio: AudioContext + MediaElementAudioSourceNode + GainNode.
// Volume lagu diatur lewat GainNode (bukan audio.volume) karena
// audio.volume diabaikan di iOS Safari.
//
// Engine sengaja ditulis tanpa React agar mudah dites dan tidak terpengaruh
// render ulang. React hanya membungkusnya lewat hooks/useAudioEngine.js.

import { audioLevels, assets } from '../config/timeline'
import { consoleNotes } from '../config/content'

const LEVEL_FADE_IN = 2 // detik, lagu masuk pelan setelah "Oke"
const clampLevel = (v) => Math.min(1, Math.max(0, v))

export function createAudioEngine() {
  let audio = null
  let ctx = null
  let gain = null
  let source = null
  let status = 'idle' // idle | playing | paused | ended
  let missing = false
  let disposed = false

  // Jam cadangan: hanya dipakai kalau file lagu tidak ada / gagal diputar,
  // supaya halaman tidak berhenti total (tetap ada pesan di console).
  let lastKnown = 0
  let fallbackMs = 0
  let fallbackRunning = false
  let fallbackMark = 0

  const listeners = new Set()

  function emit(type, detail) {
    for (const fn of listeners) {
      try {
        fn(type, detail)
      } catch (err) {
        console.error('[perpisahan] listener error', err)
      }
    }
  }

  function setStatus(next) {
    if (status === next) return
    status = next
    emit('status', next)
  }

  function ensureElement() {
    if (audio) return audio

    audio = new Audio()
    audio.preload = 'auto'
    audio.playsInline = true
    audio.setAttribute('playsinline', '')
    audio.setAttribute('aria-hidden', 'true')
    audio.style.display = 'none'
    audio.src = assets.audio
    document.body.appendChild(audio)

    audio.addEventListener('play', () => emit('play'))
    audio.addEventListener('pause', () => emit('pause'))

    audio.addEventListener('ended', () => {
      setStatus('ended')
      emit('ended')
    })

    audio.addEventListener('error', () => {
      if (missing) return
      missing = true
      console.warn(consoleNotes.noAudio)
      emit('missing', true)
      // Kalau sudah berjalan, jam cadangan lanjut dari posisi terakhir.
      if (status === 'playing') startFallback()
    })

    return audio
  }

  // Harus dipanggil dari gesture pengguna (klik "Oke") agar iOS mengizinkan.
  function ensureGraph() {
    if (gain || !audio || disposed) return

    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) {
      console.warn(
        '[perpisahan] Web Audio API tidak tersedia — volume lagu tidak bisa diatur.',
      )
      return
    }

    try {
      ctx = new Ctor()
      source = ctx.createMediaElementSource(audio)
      gain = ctx.createGain()
      gain.gain.value = 0
      source.connect(gain)
      gain.connect(ctx.destination)

      // iOS: resume dalam gesture yang sama.
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})

      fadeTo(audioLevels.speech, LEVEL_FADE_IN)
    } catch (err) {
      console.warn('[perpisahan] Gagal menyiapkan Web Audio:', err)
      ctx = null
      gain = null
      source = null
    }
  }

  function startFallback() {
    if (fallbackRunning) return
    fallbackMs = Math.max(fallbackMs, lastKnown * 1000)
    fallbackMark = performance.now()
    fallbackRunning = true
  }

  function preload() {
    ensureElement()
  }

  function start() {
    const el = ensureElement()
    ensureGraph()

    if (missing) {
      startFallback()
      setStatus('playing')
      return
    }

    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    const played = el.play()
    setStatus('playing')

    if (played && typeof played.catch === 'function') {
      played.catch((err) => {
        if (disposed) return
        console.warn(
          '[perpisahan] Lagu tidak bisa diputar:',
          err?.message || err,
        )
        // Tetap jalankan alur dengan jam cadangan.
        startFallback()
        setStatus('playing')
      })
    }
  }

  function pause() {
    if (audio && !missing && !audio.paused) audio.pause()
    if (fallbackRunning) {
      getTime() // simpan sisa waktu terakhir
      fallbackRunning = false
    }
    setStatus('paused')
  }

  function resume() {
    if (disposed) return
    if (missing || !audio) {
      startFallback()
      setStatus('playing')
      return
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
    const played = audio.play()
    if (played && typeof played.catch === 'function') {
      played.catch(() => {})
    }
    setStatus('playing')
  }

  function seek(seconds) {
    const target = Math.max(0, seconds)
    lastKnown = target
    fallbackMs = target * 1000
    if (audio && !missing) {
      try {
        audio.currentTime = target
      } catch {
        /* metadata belum siap */
      }
    }
  }

  // Tombol "Ulangi": kembali ke detik 0 dan langsung main lagi (tanpa gate).
  function replay() {
    if (disposed) return
    seek(0)

    if (missing || !audio) {
      fallbackMs = 0
      startFallback()
      setStatus('playing')
      return
    }

    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
    fadeTo(audioLevels.speech, 0.8) // level kembali pelan
    const played = audio.play()
    setStatus('playing')
    if (played && typeof played.catch === 'function') {
      played.catch(() => {
        startFallback()
        setStatus('playing')
      })
    }
  }

  // Jam utama: audio.currentTime. Fallback hanya untuk aset yang tidak ada.
  function getTime() {
    if (audio && !missing) {
      const t = audio.currentTime
      if (Number.isFinite(t)) {
        lastKnown = t
        return t
      }
    }

    if (fallbackRunning) {
      const now = performance.now()
      fallbackMs += now - fallbackMark
      fallbackMark = now
    }
    return fallbackMs / 1000
  }

  function getDuration() {
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration
    }
    return assets.audioDuration
  }

  // Level GainNode saat ini (0..1) — dipakai untuk pengecekan/debug.
  function getLevel() {
    return gain ? gain.gain.value : null
  }

  // Ramp linier untuk perubahan level yang disengaja (mis. 135 -> 139 detik).
  function fadeTo(value, duration = 0.6) {
    if (!gain || !ctx) return
    const now = ctx.currentTime
    const target = clampLevel(value)
    const g = gain.gain
    g.cancelScheduledValues(now)
    g.setValueAtTime(g.value, now)
    g.linearRampToValueAtTime(target, now + Math.max(0.02, duration))
  }

  // Setiap frame untuk level yang mengikuti waktu lagu (tanpa drift).
  function follow(value, timeConstant = 0.08) {
    if (!gain || !ctx) return
    gain.gain.setTargetAtTime(clampLevel(value), ctx.currentTime, timeConstant)
  }

  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  function destroy() {
    disposed = true
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    listeners.clear()
  }

  return {
    get status() {
      return status
    },
    get missing() {
      return missing
    },
    preload,
    start,
    pause,
    resume,
    seek,
    replay,
    getTime,
    getDuration,
    getLevel,
    fadeTo,
    follow,
    subscribe,
    destroy,
  }
}
