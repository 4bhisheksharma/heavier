import { degree, major5, mellow, semitone, tick } from './kit/instruments.ts'
import { clamp, lerp } from './kit/maths.ts'
import { breathe, soothe } from './kit/music.ts'
import { hiss, place, play, setUpSound, tone, whenSoundStarts, type Desk } from './kit/sound.ts'
import { heft } from './things.ts'

setUpSound({ tail: 3.6, brightness: 0.22 })

/** The C below middle C. */
const HOME = -21

/** The music opens up with every weight class, and holds its breath while the scale is moving. */
export const live = { height: 0, waiting: false }

function tuba(desk: Desk, freq: number, length: number, { when = 0, gain = 0.2, to = freq, out = desk.bed }: { when?: number; gain?: number; to?: number; out?: AudioNode } = {}) {
  const { ctx } = desk
  const at = Math.max(when, ctx.currentTime)
  const end = at + length
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.035)
  env.gain.setTargetAtTime(gain * 0.6, at + 0.05, 0.1)
  env.gain.setTargetAtTime(0, end, 0.04)
  const lips = ctx.createBiquadFilter()
  lips.type = 'lowpass'
  lips.Q.value = 1.5
  lips.frequency.setValueAtTime(freq * 1.5, at)
  lips.frequency.linearRampToValueAtTime(freq * 3.6, at + 0.08)
  lips.frequency.setTargetAtTime(freq * 2.4, at + 0.1, 0.14)
  for (const [type, level] of [
    ['sawtooth', 0.55],
    ['triangle', 0.8],
  ] as const) {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freq * 0.94, at)
    osc.frequency.exponentialRampToValueAtTime(freq, at + 0.05)
    if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, end)
    const part = ctx.createGain()
    part.gain.value = level
    osc.connect(part).connect(lips)
    osc.start(at)
    osc.stop(end + 0.3)
  }
  lips.connect(env)
  place(desk, env, { room: 0.4, out })
}

/** Weight is slow, so the music is too: long low notes with something light floating over them. */
export function startSound() {
  return whenSoundStarts((desk) => {
    const music = soothe(desk, {
      root: HOME,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 2, 9, 14],
      ],
      slow: 9,
      gain: 0.046,
      hum: 0.06,
      air: 0.012,
      flute: { gain: 0.034, rest: [14, 26] },
      glow: { gain: 0.018, rest: [2.4, 6] },
      open: 0.46,
    })
    let hushed = false
    const timer = setInterval(() => {
      if (live.waiting !== hushed) {
        hushed = live.waiting
        music.loud(hushed ? 0.4 : 1, hushed ? 0.7 : 2.5)
      }
      music.open(lerp(0.46, 0.74, clamp(live.height)), 4)
    }, 200)
    return () => {
      clearInterval(timer)
      music.stop()
    }
  })
}

/** Something lands. You can hear about how heavy it is, but only after you've seen what it is. */
export function land(side: 0 | 1, kg: number) {
  play((desk) => {
    const size = heft(kg)
    const pan = (side ? 0.4 : -0.4) * (1 - size)
    if (size < 0.24) {
      mellow(desk, { freq: lerp(1250, 700, size / 0.24), gain: 0.06, pan, room: 0.4 }, 0.35)
      return
    }
    const freq = 1000 * 2 ** (-size * 4.7)
    tone(desk, { freq: freq * 1.5, to: freq, attack: 0.006, decay: 0.16 + size * 0.7, gain: 0.15 + size * 0.28, pan, room: size * 0.3 })
    hiss(desk, { colour: 'brown', filter: 'lowpass', freq: 1500 - size * 1100, attack: 0.006, decay: 0.07 + size * 0.4, gain: 0.16 + size * 0.3, pan, room: size * 0.3 })
    if (size > 0.7) hiss(desk, { colour: 'brown', filter: 'lowpass', freq: 220, to: 60, attack: 0.02, decay: 1.1, gain: (size - 0.7) * 1.5, room: 0.4 })
  })
}

/** Soft mallets rolling on a big drum while the scale decides. */
export function roll(seconds: number) {
  play((desk) => {
    tick(desk)
    const { currentTime } = desk.ctx
    const hits = Math.round(seconds * 13)
    for (let i = 0; i < hits; i++) {
      const at = i / hits
      tone(desk, { freq: 88 + (i % 2) * 5, to: 76, when: currentTime + at * seconds, gain: 0.03 + 0.1 * at * at, attack: 0.016, decay: 0.16, pan: i % 2 ? 0.1 : -0.1, room: 0.3 })
    }
  })
}

/** The light side goes up on a slide whistle and the heavy one goes down. */
export function tip(heavy: 0 | 1, times: number) {
  play((desk) => {
    const far = clamp(0.4 + Math.log10(times) * 0.25)
    tone(desk, { freq: 420, to: 420 * (1 + far * 0.8), attack: 0.06, decay: 0.4, gain: 0.045, pan: heavy ? -0.4 : 0.4, room: 0.5 })
    tone(desk, { freq: 190, to: 190 / (1 + far * 1.4), attack: 0.03, decay: 0.34, gain: 0.12, pan: heavy ? 0.4 : -0.4, room: 0.2 })
  })
}

/** The heavy block reaches the end of its travel. */
export function clunk(kg: number) {
  play((desk) => {
    const size = heft(kg)
    tone(desk, { freq: 130 - size * 60, to: 46, attack: 0.008, decay: 0.2 + size * 0.24, gain: 0.2 + size * 0.14, room: 0.2 })
    hiss(desk, { colour: 'pink', filter: 'lowpass', freq: 600, attack: 0.006, decay: 0.08, gain: 0.18, room: 0.15 })
  })
}

export function right(streak: number) {
  play((desk) => {
    const { currentTime } = desk.ctx
    const from = Math.min(streak, 10)
    for (const [i, step] of [0, 2, 4].entries()) mellow(desk, { freq: degree(HOME + 12, major5, from + step), when: currentTime + i * 0.13, gain: 0.085, room: 0.6 }, 1.7)
  })
}

/** Up a class: a wide chord that keeps opening. */
export function promoted() {
  play((desk) => {
    const { currentTime } = desk.ctx
    for (const [i, step] of [-12, -5, 0, 4, 7, 12, 16].entries()) breathe(desk, { freq: semitone(HOME + 12 + step), when: currentTime + i * 0.13, length: 4.6 - i * 0.2, gain: 0.05, pan: (i - 3) * 0.16, room: 0.6 }, 0.18)
    for (const [i, step] of [0, 2, 4, 5, 7].entries()) mellow(desk, { freq: degree(HOME + 24, major5, step), when: currentTime + 0.1 + i * 0.15, gain: 0.07, room: 0.7 }, 2.1)
  })
}

export function wrong() {
  play((desk) => {
    const { currentTime } = desk.ctx
    // Two notes on a tuba, the second one letting go.
    tuba(desk, semitone(-24), 0.3, { when: currentTime + 0.12, gain: 0.2, out: desk.fx })
    tuba(desk, semitone(-27), 0.9, { when: currentTime + 0.56, gain: 0.22, to: semitone(-29), out: desk.fx })
  })
}

export const fling = () => play((desk) => tone(desk, { freq: 220, to: 620, attack: 0.03, decay: 0.26, gain: 0.05, room: 0.4 }))
export const press = () => play((desk) => tick(desk))
