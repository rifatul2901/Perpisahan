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
  let endedMark = null
  let freezeMark = null
  let freezeBase = 0
  let everPlayed = false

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

    audio.addEventListener('play', () => {
      endedMark = null
      freezeMark = null
      everPlayed = true
      emit('play')
    })
    audio.addEventListener('pause', () => emit('pause'))

    audio.addEventListener('ended', () => {
      // Jam perlu terus berjalan setelah lagu habis, supaya teks penutup dan
      // kredit tetap tampil walau video baru selesai di dekat akhir lagu.
      lastKnown = Number.isFinite(audio.duration) ? audio.duration : lastKnown
      endedMark = performance.now()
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
      // iOS: beri tahu sistem bahwa halaman ini memutar media (bukan efek
      // singkat), supaya sesi audio tidak dipotong saat video mulai.
      if (navigator.audioSession) {
        try {
          navigator.audioSession.type = 'playback'
        } catch {
          /* belum didukung */
        }
      }

      ctx = new Ctor()
      source = ctx.createMediaElementSource(audio)
      gain = ctx.createGain()
      gain.gain.value = 0
      source.connect(gain)
      gain.connect(ctx.destination)

      // Beberapa browser (terutama iOS Safari) menangguhkan AudioContext saat
      // elemen <video> mulai bersuara. Coba hidupkan lagi setiap kali state
      // berubah, supaya lagu tidak hilang selama Scene 2.
      ctx.addEventListener?.('statechange', resumeContext)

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

  let lastNudge = 0

  function resumeContext() {
    if (!ctx || disposed) return
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  // Dipanggil berkala oleh jam lagu: jaga audio tetap hidup.
  function nudge() {
    if (!ctx && !audio) return
    if (ctx && ctx.state !== 'running') resumeContext()

    // Di sebagian HP, memutar <video> membuat elemen lagu ikut dijeda.
    // Hidupkan lagi supaya lagu dan jam tidak berhenti.
    if (
      audio &&
      !missing &&
      status === 'playing' &&
      audio.paused &&
      !document.hidden
    ) {
      const now = performance.now()
      if (now - lastNudge > 1000) {
        lastNudge = now
        const played = audio.play()
        if (played && typeof played.catch === 'function') played.catch(() => {})
      }
    }
  }

  // Suara asli video ikut dimasukkan ke AudioContext yang sama. Dengan satu
  // jalur audio, iOS tidak memotong lagu ketika video mulai bersuara.
  function attachMediaElement(el) {
    if (!ctx || !el || el.dataset.audioRouted === '1') return
    try {
      const node = ctx.createMediaElementSource(el)
      node.connect(ctx.destination)
      el.dataset.audioRouted = '1'
    } catch (err) {
      console.warn(
        '[perpisahan] Suara video tidak bisa digabung ke Web Audio:',
        err,
      )
    }
  }

  function getContextState() {
    return ctx ? ctx.state : 'none'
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
    endedMark = null
    freezeMark = null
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

  // Jam utama: audio.currentTime. Setelah lagu habis, jam lanjut sendiri
  // supaya Scene 3 tetap berjalan sampai teks penutup dan kredit selesai.
  function getTime() {
    if (endedMark !== null) {
      return lastKnown + (performance.now() - endedMark) / 1000
    }

    if (audio && !missing) {
      const t = audio.currentTime
      if (Number.isFinite(t)) {
        // Kalau elemen lagu dijeda sistem saat video bersuara, jam tetap
        // berjalan (setelah jeda singkat) agar penutup tidak ikut membeku.
        if (
          status === 'playing' &&
          everPlayed &&
          audio.paused &&
          !document.hidden
        ) {
          if (freezeMark === null) {
            freezeMark = performance.now()
            freezeBase = t
          }
          const held = performance.now() - freezeMark
          if (held > 800) return freezeBase + (held - 800) / 1000
        } else {
          freezeMark = null
        }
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
    getContextState,
    nudge,
    attachMediaElement,
    fadeTo,
    follow,
    subscribe,
    destroy,
  }
}
