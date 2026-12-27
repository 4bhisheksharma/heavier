import { compose } from './kit/compose.ts'
import { bell, degree, major5, pluck, semitone, tick } from './kit/instruments.ts'
import { clamp, lerp, seeded } from './kit/maths.ts'
import { everyBeat, hiss, place, play, setUpSound, tone, whenSoundStarts, type Desk } from './kit/sound.ts'
import { heft } from './things.ts'

setUpSound({ tail: 1.2, brightness: 0.5 })

/** The band plays more, and faster, as the streak grows. */
export const live = { streak: 0, waiting: false }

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
  lips.frequency.linearRampToValueAtTime(freq * 6, at + 0.06)
  lips.frequency.setTargetAtTime(freq * 3, at + 0.08, 0.12)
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
  place(desk, env, { room: 0.12, out })
}

/** Each bar's bass note and the chord above it, in semitones from A4. */
const bars = [
  { bass: -28, chord: [-16, -12, -9] },
  { bass: -31, chord: [-16, -12, -7] },
  { bass: -26, chord: [-14, -11, -7] },
  { bass: -33, chord: [-17, -14, -11] },
]

/** An oom-pah band: a tuba for the heavy side and a glockenspiel for the light one. */
export function startSound() {
  return whenSoundStarts((desk) => {
    let tune = compose(seeded('cloud'), 8, 0.6, 0, 9)
    let long = false
    let quiet = 1
    return everyBeat(
      desk,
      () => {
        const beat = 60 / lerp(100, 134, clamp(live.streak / 22))
        long = !long
        return beat * (long ? 0.58 : 0.42)
      },
      (when, count) => {
        const step = count % 32
        const { bass, chord } = bars[Math.floor(step / 8)]
        const beat = step % 8
        // Holds its breath while the scale is moving.
        quiet += ((live.waiting ? 0.25 : 1) - quiet) * 0.6
        const busy = clamp(live.streak / 10)
        if (beat === 0) tuba(desk, semitone(bass), 0.26, { when, gain: 0.2 * quiet })
        if (beat === 4) tuba(desk, semitone(bass + (bass > -30 ? -5 : 7)), 0.2, { when, gain: 0.17 * quiet })
        if (beat === 2 || beat === 6) {
          chord.forEach((note, i) => pluck(desk, { freq: semitone(note), when: when + i * 0.004, gain: 0.085 * quiet, pan: -0.25, room: 0.15, out: desk.bed }, 0.965, 0.55))
          if (live.streak > 3) hiss(desk, { freq: 5200, q: 0.7, when, gain: 0.022 * quiet, decay: 0.05, pan: 0.2, out: desk.bed })
        }
        if (step === 0 && count % 64 === 0 && count) tune = compose(seeded(count), 8, 0.45 + busy * 0.35, 0, 9)
        const note = tune[step]
        if (note !== null && count >= 32) bell(desk, { freq: degree(-4, major5, note), when, gain: (0.022 + busy * 0.014) * quiet, pan: 0.3, room: 0.3, out: desk.bed }, 0.7, [1, 2.8])
      },
    )
  })
}

/** Something lands. You can hear about how heavy it is, but only after you've seen what it is. */
export function land(side: 0 | 1, kg: number) {
  play((desk) => {
    const size = heft(kg)
    const pan = (side ? 0.4 : -0.4) * (1 - size)
    if (size < 0.24) {
      bell(desk, { freq: lerp(3100, 1500, size / 0.24), gain: 0.05, pan, room: 0.25 }, 0.22, [1, 2.3])
      return
    }
    const freq = 1000 * 2 ** (-size * 4.7)
    tone(desk, { freq: freq * 1.9, to: freq, attack: 0.002, decay: 0.12 + size * 0.6, gain: 0.16 + size * 0.34, pan, room: size * 0.2 })
    hiss(desk, { colour: 'brown', filter: 'lowpass', freq: 3200 - size * 2500, decay: 0.05 + size * 0.4, gain: 0.16 + size * 0.34, pan, room: size * 0.3 })
    if (size > 0.7) hiss(desk, { colour: 'brown', filter: 'lowpass', freq: 220, to: 60, attack: 0.02, decay: 1.1, gain: (size - 0.7) * 1.5, room: 0.4 })
  })
}

/** A drum roll while the scale decides. */
export function roll(seconds: number) {
  play((desk) => {
    tick(desk)
    const { currentTime } = desk.ctx
    const hits = Math.round(seconds * 26)
    for (let i = 0; i < hits; i++) {
      const at = i / hits
      hiss(desk, { colour: 'pink', freq: 330 + (i % 2) * 70, q: 1.2, when: currentTime + at * seconds, gain: 0.05 + 0.16 * at * at, decay: 0.05, pan: i % 2 ? 0.1 : -0.1 })
    }
  })
}

/** The light side goes up on a slide whistle and the heavy one goes down. */
export function tip(heavy: 0 | 1, times: number) {
  play((desk) => {
    const far = clamp(0.4 + Math.log10(times) * 0.25)
    tone(desk, { freq: 620, to: 620 * (1 + far), attack: 0.03, decay: 0.34, gain: 0.05, pan: heavy ? -0.4 : 0.4, room: 0.2 })
    tone(desk, { type: 'triangle', freq: 210, to: 210 / (1 + far * 1.4), attack: 0.01, decay: 0.26, gain: 0.12, pan: heavy ? 0.4 : -0.4 })
  })
}

/** The heavy block reaches the end of its travel. */
export function clunk(kg: number) {
  play((desk) => {
    const size = heft(kg)
    tone(desk, { freq: 150 - size * 70, to: 46, decay: 0.16 + size * 0.2, gain: 0.2 + size * 0.16 })
    hiss(desk, { colour: 'pink', filter: 'lowpass', freq: 900, decay: 0.06, gain: 0.2 })
  })
}

export function right(streak: number) {
  play((desk) => {
    const { currentTime } = desk.ctx
    const from = Math.min(streak, 10)
    for (const [i, step] of [0, 2, 4].entries()) bell(desk, { freq: degree(-4, major5, from + step), when: currentTime + i * 0.075, gain: 0.09, room: 0.35 }, 1, [1, 2.76, 5.4])
  })
}

export function wrong() {
  play((desk) => {
    const { currentTime } = desk.ctx
    tuba(desk, semitone(-21), 0.2, { when: currentTime + 0.12, gain: 0.3, out: desk.fx })
    tuba(desk, semitone(-22), 0.2, { when: currentTime + 0.4, gain: 0.3, out: desk.fx })
    tuba(desk, semitone(-23), 0.75, { when: currentTime + 0.68, gain: 0.34, to: semitone(-26), out: desk.fx })
  })
}

export const fling = () => play((desk) => tone(desk, { freq: 240, to: 1100, attack: 0.01, decay: 0.2, gain: 0.06, room: 0.15 }))
export const press = () => play((desk) => tick(desk))
