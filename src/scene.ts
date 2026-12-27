import { calm, eachFrame, fitCanvas } from './kit/frame.ts'
import { clamp } from './kit/maths.ts'
import { heft } from './things.ts'

/** One half of the scale: a block that moves up and down with something standing on it. */
export interface Parts {
  block: HTMLElement
  thing: HTMLElement
  shadow: HTMLElement
}

export interface Scene {
  /** Lets something new fall onto a side. */
  drop: (side: 0 | 1, kg: number, wait?: number) => void
  /** Flings a side's old thing off the top of the screen. */
  fling: (side: 0 | 1) => void
  /** Frees the blocks. The heavy side sinks and the other rises. */
  tip: (heavy: 0 | 1, times: number) => void
  /** Brings both blocks back level. */
  level: () => void
  /** Presses down on a side without giving anything away. */
  nudge: (side: 0 | 1) => void
  dispose: () => void
}

interface Side {
  y: number
  speed: number
  target: number
  stopped: boolean
  /** Height of the thing above its block, in pixels. */
  up: number
  rise: number
  state: 'gone' | 'waiting' | 'falling' | 'still' | 'leaving'
  wait: number
  kg: number
  squash: number
  squashing: number
  lean: number
  leaning: number
}

interface Puff {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  age: number
  life: number
  side: 0 | 1
}

export function createScene(
  stage: HTMLElement,
  dust: HTMLCanvasElement,
  sign: HTMLElement,
  parts: [Parts, Parts],
  colours: [string, string],
  events: { land: (side: 0 | 1, kg: number) => void; stop: (kg: number) => void },
): Scene {
  const ctx = dust.getContext('2d')!
  const still = calm()
  let width = 1
  let height = 1
  let ratio = 1
  let shake = 0
  let puffs: Puff[] = []
  let dirty = false
  const sides = [0, 1].map(
    (): Side => ({ y: 0, speed: 0, target: 0, stopped: true, up: 0, rise: 0, state: 'gone', wait: 0, kg: 1, squash: 0, squashing: 0, lean: 0, leaning: 0 }),
  ) as [Side, Side]

  const unfit = fitCanvas(dust, (w, h, r) => {
    width = w
    height = h
    ratio = r
  })

  /** How far a block can travel each way without its thing covering the question. */
  const reach = () => clamp((height - 180) * 0.1, 18, 96)

  function smoke(side: 0 | 1, kg: number) {
    const size = heft(kg)
    if (size < 0.38) return
    const box = parts[side].thing.getBoundingClientRect()
    const from = stage.getBoundingClientRect()
    const middle = box.left - from.left + box.width / 2
    const floor = box.bottom - from.top
    const count = Math.round(4 + size * 22)
    for (let i = 0; i < count; i++) {
      const way = i % 2 ? 1 : -1
      const push = Math.random()
      puffs.push({
        x: middle + way * box.width * (0.2 + 0.3 * push),
        y: floor - Math.random() * 4,
        vx: way * (40 + push * 260 * size),
        vy: -(10 + Math.random() * 110 * size),
        size: (4 + Math.random() * 15) * (0.5 + size),
        age: 0,
        life: 0.5 + Math.random() * 0.6,
        side,
      })
    }
  }

  function land(side: 0 | 1) {
    const it = sides[side]
    const size = heft(it.kg)
    const hit = Math.min(1, Math.abs(it.rise) / 1600)
    it.squashing += (2.2 + size * 2.4) * hit
    it.speed += size ** 2 * 620 * hit
    it.leaning += (Math.random() - 0.5) * 3 * (1 - size)
    if (size > 0.62) shake = Math.max(shake, (size - 0.62) * 34 * hit)
    smoke(side, it.kg)
    events.land(side, it.kg)
  }

  const stop = eachFrame((dt, time) => {
    let moving = false
    for (const i of [0, 1] as const) {
      const it = sides[i]
      const { block, thing, shadow } = parts[i]

      // The block, on a spring.
      it.speed += (it.target - it.y) * 190 * dt
      it.speed *= Math.exp(-11 * dt)
      it.y += it.speed * dt
      if (!it.stopped && it.y >= it.target) {
        it.stopped = true
        events.stop(it.kg)
        shake = Math.max(shake, 3 + heft(it.kg) * 9)
      }

      if (it.state === 'waiting') {
        it.wait -= dt
        if (it.wait <= 0) it.state = 'falling'
      }
      if (it.state === 'falling') {
        it.rise -= 5200 * dt
        it.up += it.rise * dt
        if (it.up <= 0) {
          it.up = 0
          land(i)
          // Light things bounce. Heavy ones stay where they land.
          const bounce = 0.36 * (1 - heft(it.kg)) ** 1.6
          it.rise = -it.rise * bounce
          if (it.rise < 160) {
            it.rise = 0
            it.state = 'still'
          }
        }
      } else if (it.state === 'leaving') {
        it.rise += 6500 * dt
        it.up += it.rise * dt
        it.lean += it.leaning * dt
        if (it.up > height * 1.2) it.state = 'gone'
      }

      // Squash and stretch, and a small wobble.
      it.squashing += -it.squash * 420 * dt
      it.squashing *= Math.exp(-13 * dt)
      it.squash += it.squashing * dt
      if (it.state !== 'leaving') {
        it.leaning += -it.lean * 260 * dt
        it.leaning *= Math.exp(-9 * dt)
        it.lean += it.leaning * dt
      }

      const gone = it.state === 'gone' || it.state === 'waiting'
      const stretch = it.state === 'falling' || it.state === 'leaving' ? clamp(Math.abs(it.rise) / 9000, 0, 0.16) : 0
      const flat = clamp(it.squash, -0.2, 0.3) - stretch
      block.style.transform = `translate3d(0,${it.y.toFixed(2)}px,0)`
      thing.style.transform = `translate3d(0,${(-it.up).toFixed(2)}px,0) rotate(${it.lean.toFixed(4)}rad) scale(${(1 + flat * 0.55).toFixed(4)},${(1 - flat).toFixed(4)})`
      thing.style.opacity = gone ? '0' : '1'
      const near = gone ? 0 : 1 - clamp(it.up / (height * 0.4))
      shadow.style.opacity = near.toFixed(3)
      shadow.style.transform = `scale(${(0.6 + near * 0.4).toFixed(3)},1)`
      if (Math.abs(it.speed) > 0.5 || it.state !== 'still') moving = true
    }

    // The sign rides on the corner of whichever block is higher.
    sign.style.transform = `translate3d(0,${Math.min(sides[0].y, sides[1].y, 0).toFixed(2)}px,0)`

    shake *= Math.exp(-7 * dt)
    if (shake < 0.15) shake = 0
    stage.style.transform = shake && !still ? `translate3d(${(Math.sin(time * 71) * shake).toFixed(2)}px,${(Math.sin(time * 93) * shake).toFixed(2)}px,0)` : ''

    if (!puffs.length && !dirty) return
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    puffs = puffs.filter((puff) => (puff.age += dt) < puff.life)
    for (const puff of puffs) {
      const t = puff.age / puff.life
      puff.vx *= Math.exp(-4 * dt)
      puff.vy *= Math.exp(-3 * dt)
      puff.x += puff.vx * dt
      puff.y += puff.vy * dt
      ctx.globalAlpha = (1 - t) ** 1.5 * 0.9
      ctx.fillStyle = colours[puff.side]
      ctx.beginPath()
      ctx.arc(puff.x, puff.y, puff.size * (0.6 + t * 0.9), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    dirty = puffs.length > 0 || moving
  })

  return {
    drop(side, kg, wait = 0) {
      const it = sides[side]
      Object.assign(it, { kg, up: height * 0.9, rise: 0, squash: 0, squashing: 0, lean: 0, leaning: 0, wait, state: 'waiting' })
      if (still) {
        Object.assign(it, { up: 0, state: 'still' })
        events.land(side, kg)
      }
    },
    fling(side) {
      const it = sides[side]
      if (still) {
        it.state = 'gone'
        return
      }
      it.state = 'leaving'
      it.rise = 900
      it.leaning = side ? 5 : -5
      it.speed -= 520
    },
    tip(heavy, times) {
      const far = reach() * clamp(0.45 + Math.log10(times) * 0.28)
      sides[heavy].target = far
      sides[heavy].stopped = false
      const other = sides[1 - heavy]
      other.target = -far
      if (still) for (const it of sides) it.y = it.target
    },
    level() {
      for (const it of sides) {
        it.target = 0
        it.stopped = true
        if (still) it.y = 0
      }
    },
    nudge(side) {
      sides[side].speed += 190
    },
    dispose() {
      stop()
      unfit()
    },
  }
}
