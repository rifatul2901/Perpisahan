// Engine audio: AudioContext + MediaElementAudioSourceNode + GainNode.
// Volume lagu diatur lewat GainNode (bukan audio.volume) karena
// audio.volume diabaikan di iOS Safari.
//
// Jam utama memakai jam virtual yang selalu berjalan selama lagu seharusnya
// diputar. Di sebagian HP, memutar <video> membuat elemen <audio> berhenti
// (walau statusnya masih "playing"), sehingga kalau jam bergantung langsung
// pada audio.currentTime, seluruh animasi ikut membeku. Jam virtual tetap
// berjalan dan menyelaraskan diri ke posisi lagu saat lagu benar-benar maju.
//
// Engine sengaja ditulis tanpa React agar mudah dites dan tidak terpengaruh
// render ulang. React hanya membungkusnya lewat hooks/useAudioEngine.js.

import { audioLevels, assets } from '../config/timeline'
import { consoleNotes } from '../config/content'

const LEVEL_FADE_IN = 2 // detik, lagu masuk pelan setelah "Oke"
const clampLevel = (v) => Math.min(1, Math.max(0, v))
const nowMs = () => performance.now()

export function createAudioEngine() {
  let audio = null
  let ctx = null
  let gain = null
  let source = null
  let status = 'idle' // idle | playing | paused | ended
  let missing = false
  let disposed = false

  // Jam virtual (detik lagu).
  let clockBase = 0
  let clockMark = 0
  let clockRunning = false

  let lastNudge = 0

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

  function clockRead() {
    if (!clockRunning) return clockBase
    return clockBase + (nowMs() - clockMark) / 1000
  }

  function clockSet(seconds) {
    clockBase = Math.max(0, seconds)
    clockMark = nowMs()
  }

  function clockRun(run) {
    if (run === clockRunning) return
    if (run) {
      clockMark = nowMs()
      clockRunning = true
    } else {
      clockBase = clockRead()
      clockRunning = false
    }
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
      clockRun(true)
      emit('play')
    })
    audio.addEventListener('pause', () => emit('pause'))

    audio.addEventListener('ended', () => {
      // Jam terus berjalan setelah lagu habis, supaya teks penutup dan kredit
      // tetap tampil walau video baru selesai di dekat akhir lagu.
      clockSet(getDuration())
      clockRun(true)
      setStatus('ended')
      emit('ended')
    })

    audio.addEventListener('error', () => {
      if (missing) return
      missing = true
      console.warn(consoleNotes.noAudio)
      emit('missing', true)
      // Jam virtual tetap berjalan supaya alur tidak berhenti total.
      if (status === 'playing') clockRun(true)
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

  function resumeContext() {
    if (!ctx || disposed) return
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  // Dipanggil tiap frame oleh jam lagu. Menjaga audio tetap bersuara dan
  // menyelaraskan posisi lagu dengan jam virtual.
  function nudge() {
    if (disposed) return
    if (ctx && ctx.state !== 'running') resumeContext()
    if (!audio || missing) return
    if (status !== 'playing' && status !== 'ended') return

    const now = nowMs()
    if (now - lastNudge < 1000) return
    lastNudge = now

    if (status === 'ended') return
    if (document.hidden) return

    const target = clockRead()
    const duration = Number.isFinite(audio.duration) ? audio.duration : Infinity
    const clamped = Math.min(target, Math.max(0, duration - 0.05))

    if (audio.paused) {
      // Lagu dijeda sistem (mis. saat video mulai diputar): coba mainkan lagi
      // dari posisi jam yang sekarang.
      try {
        audio.currentTime = clamped
      } catch {
        /* metadata belum siap */
      }
      const played = audio.play()
      if (played && typeof played.catch === 'function') played.catch(() => {})
      return
    }

    // Lagu masih berjalan tapi posisinya tertinggal jauh (pernah membeku).
    if (Math.abs(audio.currentTime - target) > 1.5) {
      try {
        audio.currentTime = clamped
      } catch {
        /* metadata belum siap */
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

  function preload() {
    ensureElement()
  }

  function start() {
    const el = ensureElement()
    ensureGraph()

    clockSet(0)
    clockRun(true)

    if (missing) {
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
        // Jam virtual tetap berjalan; nudge akan mencoba memutar lagi.
        setStatus('playing')
      })
    }
  }

  function pause() {
    clockRun(false)
    if (audio && !missing && !audio.paused) audio.pause()
    setStatus('paused')
  }

  function resume() {
    if (disposed) return
    clockRun(true)
    if (missing || !audio) {
      setStatus('playing')
      return
    }
    resumeContext()
    const played = audio.play()
    if (played && typeof played.catch === 'function') {
      played.catch(() => {})
    }
    setStatus('playing')
  }

  function seek(seconds) {
    const target = Math.max(0, seconds)
    clockSet(target)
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
    clockRun(true)

    if (missing || !audio) {
      setStatus('playing')
      return
    }

    resumeContext()
    fadeTo(audioLevels.speech, 0.8) // level kembali pelan
    const played = audio.play()
    setStatus('playing')
    if (played && typeof played.catch === 'function') {
      played.catch(() => {})
    }
  }

  // Jam utama: jam virtual. Kalau lagu benar-benar maju, posisinya dipakai
  // sebagai acuan supaya animasi tidak melenceng dari musik.
  function getTime() {
    if (audio && !missing && !audio.paused) {
      const t = audio.currentTime
      // Hanya selaraskan bila lagu lebih maju; kalau lagu tertinggal (pernah
      // membeku) jam tidak boleh mundur, nudge yang akan menyusulkan lagu.
      if (Number.isFinite(t) && t - clockRead() > 1.2) clockSet(t)
    }
    return Math.max(0, clockRead())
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
    clockRun(false)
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
