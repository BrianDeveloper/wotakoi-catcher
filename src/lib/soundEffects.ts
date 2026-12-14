const MUTE_STORAGE_KEY = 'wotakoi-sfx-muted'

let audioCtx: AudioContext | null = null
let lastMoveTickAt = 0

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (isSfxMuted()) return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) {
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function isSfxMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function setSfxMuted(muted: boolean): void {
  try {
    if (muted) localStorage.setItem(MUTE_STORAGE_KEY, 'true')
    else localStorage.removeItem(MUTE_STORAGE_KEY)
  } catch {
    // El almacenamiento puede no estar disponible
  }
}

function playTone({
  frequency,
  endFrequency,
  duration,
  type = 'square',
  gain = 0.045,
  delay = 0,
}: {
  frequency: number
  endFrequency?: number
  duration: number
  type?: OscillatorType
  gain?: number
  delay?: number
}) {
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const start = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const vol = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, start)
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration)
    }
    vol.gain.setValueAtTime(gain, start)
    vol.gain.exponentialRampToValueAtTime(0.001, start + duration)
    osc.connect(vol)
    vol.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + duration + 0.01)
  } catch {
    // Ignorar errores de reproducción si el navegador bloquea el audio
  }
}

export function playMoveTick(): void {
  const now = Date.now()
  if (now - lastMoveTickAt < 90) return
  lastMoveTickAt = now
  playTone({ frequency: 240, endFrequency: 280, duration: 0.035, type: 'square', gain: 0.02 })
}

export function playDrop(): void {
  playTone({ frequency: 520, endFrequency: 210, duration: 0.28, type: 'triangle', gain: 0.045 })
}

export function playGrab(): void {
  playTone({ frequency: 340, endFrequency: 180, duration: 0.09, type: 'square', gain: 0.05 })
  playTone({ frequency: 660, endFrequency: 880, duration: 0.08, type: 'square', gain: 0.04, delay: 0.08 })
}

export function playShake(): void {
  playTone({ frequency: 140, endFrequency: 95, duration: 0.12, type: 'sawtooth', gain: 0.04 })
  playTone({ frequency: 180, endFrequency: 110, duration: 0.14, type: 'sawtooth', gain: 0.035, delay: 0.11 })
}

export function playDispense(): void {
  playTone({ frequency: 523.25, duration: 0.08, type: 'square', gain: 0.045 })
  playTone({ frequency: 659.25, duration: 0.1, type: 'square', gain: 0.045, delay: 0.08 })
}

export function playOpenCapsule(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((frequency, idx) => {
    playTone({ frequency, duration: 0.11, type: 'square', gain: 0.045, delay: idx * 0.075 })
  })
}
