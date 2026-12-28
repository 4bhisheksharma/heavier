import { useEffect, useMemo, useRef, useState } from 'react'
import { calm } from '../kit/frame.ts'
import { clamp, seeded } from '../kit/maths.ts'
import { factOf, firstPair, nameOf, ratio } from '../pick.ts'
import { picture } from '../pictures.ts'
import { createScene, type Scene } from '../scene.ts'
import * as sound from '../sound.ts'
import { weigh } from '../things.ts'
import { Weight } from '../Weight.tsx'
import { beginsAt, type Playing } from './rooms/game.ts'
import { facing, type Seat } from './rooms/room.ts'
import { useHands, type Hands } from './rooms/useHands.ts'
import { useNow } from './rooms/useNow.ts'

/** Eight questions, each from a heavier class than the last. */
const STEPS = 8
const pairOf = (seed: number, step: number) => firstPair(seeded(`${seed} ${step}`), step - 1)

/** How long there is to answer, and to look at the answer, in milliseconds. */
const LIMIT = 9000
const LOOK = 4600
/** Things need a moment to land before the clock starts. */
const FALL = 900
const LATE = '-'

interface Pick {
  side: 0 | 1
  /** How long it took, on their own clock, so a slow connection doesn't matter. */
  took: number
}

function read(what: string): Pick | null {
  if (what === LATE) return null
  const [side, took] = what.split(' ').map(Number)
  return { side: side ? 1 : 0, took }
}

/** Two points for the right answer, or one if the other player was right first. */
function points(hand: Hands, heavy: 0 | 1): Record<Seat, number> {
  const [a, b] = [read(hand.a), read(hand.b)]
  const right = (pick: Pick | null) => pick?.side === heavy
  const score = (one: Pick | null, other: Pick | null) => (!right(one) ? 0 : right(other) && other!.took < one!.took ? 1 : 2)
  return { a: score(a, b), b: score(b, a) }
}

export function SameScale({ room, state, round, over, other }: Playing) {
  const { me } = room
  const { seed, step, match } = round
  const them = facing(me)
  const stage = useRef<HTMLDivElement>(null)
  const dust = useRef<HTMLCanvasElement>(null)
  const sign = useRef<HTMLSpanElement>(null)
  const scene = useRef<Scene>(null)
  const blocks = useRef<HTMLElement[]>([])
  const sprites = useRef<HTMLElement[]>([])
  const shadows = useRef<HTMLElement[]>([])
  const hands = useHands(room, state, round)
  const now = useNow(room)
  // The question that's standing on the scale. It changes while the old one is in the air.
  const [standing, setStanding] = useState(0)
  const [own, setOwn] = useState<{ step: number; pick: Pick | null }>({ step: 0, pick: null })

  const pairs = useMemo(() => Array.from({ length: STEPS }, (_, i) => pairOf(seed, i + 1)), [seed])
  const heavies = useMemo(() => pairs.map(([a, b]) => (a.kg > b.kg ? 0 : 1) as 0 | 1), [pairs])
  const pair = pairs[Math.max(1, standing) - 1]
  const heavy = heavies[step - 1]
  const opens = beginsAt(round) + FALL
  const begun = now >= beginsAt(round)
  const ended = over !== null
  const played = own.step === step || (state.people[me]?.played ?? 0) >= match * 100 + step
  const both = hands.length >= step && standing === step ? hands[step - 1] : null
  const left = opens + LIMIT - now
  const open = now >= opens && left > 0 && !played && standing === step
  const total = { a: 0, b: 0 }
  hands.slice(0, both ? step : step - 1).forEach((hand, i) => {
    const got = points(hand, heavies[i])
    total.a += got.a
    total.b += got.b
  })

  useEffect(() => {
    const parts = [0, 1].map((i) => ({ block: blocks.current[i], thing: sprites.current[i], shadow: shadows.current[i] })) as Parameters<typeof createScene>[3]
    const made = createScene(stage.current!, dust.current!, sign.current!, parts, ['#fff0f7', '#fffbe6'], { land: sound.land, stop: sound.clunk })
    scene.current = made
    return () => {
      scene.current = null
      made.dispose()
    }
  }, [])

  // The old pair flies off and the next one lands, on both screens at the same time.
  useEffect(() => {
    if (!begun || ended) return
    let here = true
    const [a, b] = pairOf(seed, step)
    const ready = [a, b].map((thing) => {
      const image = new Image()
      image.src = picture(thing)
      return image.decode().catch(() => {})
    })
    if (step < STEPS) for (const thing of pairOf(seed, step + 1)) new Image().src = picture(thing)
    scene.current?.level()
    if (step > 1) {
      sound.fling()
      scene.current?.fling(0)
      scene.current?.fling(1)
    }
    const timer = setTimeout(
      () => {
        const patience = new Promise((done) => setTimeout(done, 1500))
        void Promise.race([Promise.all(ready), patience]).then(() => {
          if (!here) return
          setStanding(step)
          scene.current?.drop(0, a.kg, 0.05)
          scene.current?.drop(1, b.kg, 0.2)
        })
      },
      step > 1 && !calm() ? 360 : 0,
    )
    return () => {
      here = false
      clearTimeout(timer)
    }
  }, [begun, ended, step, seed])

  function choose(side: 0 | 1) {
    if (!open) return
    const pick = { side, took: Math.round(clamp(room.now() - opens, 0, LIMIT)) }
    setOwn({ step, pick })
    scene.current?.nudge(side)
    sound.press()
    room.play(`${side} ${pick.took}`)
  }

  const late = begun && left <= -400 && !played && !ended
  useEffect(() => {
    if (late) room.play(LATE)
  }, [late, room, step])

  const answered = both !== null
  useEffect(() => {
    if (!answered) return
    const pair = pairOf(seed, step)
    scene.current?.tip(heavy, ratio(pair))
    sound.tip(heavy, ratio(pair))
  }, [answered, heavy, seed, step])

  const mine = both ? read(both[me]) : own.step === step ? own.pick : null
  const theirs = both ? read(both[them]) : null
  const right = mine?.side === heavy
  useEffect(() => {
    if (!answered) return
    const timer = setTimeout(() => (right ? sound.right(step) : sound.wrong()), 220)
    return () => clearTimeout(timer)
  }, [answered, right, step])

  const [a, b] = [total.a, total.b]
  useEffect(() => {
    if (!answered || ended) return
    const timer = setTimeout(() => (step < STEPS ? room.next(step + 1) : room.finish(a > b ? 'a' : b > a ? 'b' : 'draw', `${a} ${b}`)), LOOK)
    return () => clearTimeout(timer)
  }, [answered, ended, step, a, b, room])

  useEffect(() => {
    sound.live.height = step / STEPS
    sound.live.waiting = open
    return () => {
      sound.live.waiting = false
    }
  }, [step, open])

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return
      if (event.key === 'ArrowLeft') choose(0)
      if (event.key === 'ArrowRight') choose(1)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const names = pair.map(nameOf)
  const got = both && points(both, heavy)
  let title = 'Which is heavier?'
  let text = ''
  if (got) {
    title = got[me] === 2 ? (got[them] === 1 ? 'Right, and first!' : 'Right!') : got[me] === 1 ? `Right, but ${other} was faster` : mine ? 'Not that one' : 'Too slow'
    text = factOf(pair[heavy])
  } else if (played) {
    title = mine ? 'You’ve picked' : own.step === step || !late ? 'You’ve answered' : 'Too slow'
    text = `Waiting for ${other}.`
  }

  return (
    <div className={`weighing colours-${(step - 1) % 5}${open ? ' is-ask' : ''}`} hidden={ended}>
      <div className="stage" ref={stage}>
        {pair.map((one, i) => {
          const here = [mine?.side === i && 'You', both && theirs?.side === i && other].filter(Boolean)
          return (
            <button key={i} type="button" className={`side side-${i}`} onClick={() => choose(i as 0 | 1)} disabled={!open} aria-label={both ? `${names[i]}, ${weigh(one.kg).join(' ')}` : names[i]}>
              <span className="block" ref={(node) => void (blocks.current[i] = node!)}>
                <span className="spot">
                  <span className="shadow" ref={(node) => void (shadows.current[i] = node!)} />
                  <span className={one.count > 1 ? 'thing crowd' : 'thing'} ref={(node) => void (sprites.current[i] = node!)}>
                    {Array.from({ length: one.count > 1 ? 3 : 1 }, (_, k) => (
                      <img key={k} src={picture(one)} alt="" draggable={false} />
                    ))}
                  </span>
                </span>
                <span className="label" style={{ visibility: standing ? 'visible' : 'hidden' }}>
                  <span className="name">{names[i]}</span>
                  <Weight kg={one.kg} shown={answered} />
                  <span className="picks">
                    {here.map((who) => (
                      <b key={String(who)}>{who}</b>
                    ))}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
        <canvas className="dust" ref={dust} aria-hidden="true" />
        <span className="sign" ref={sign} data-heavy={answered ? heavy : undefined} aria-hidden="true">
          <span className="sign-or">or</span>
          <svg viewBox="0 0 24 24">
            <path d="M7 4.5 17 12 7 19.5" />
          </svg>
        </span>
      </div>

      {begun && (
        <div className="ask" aria-live="polite">
          <h2 key={title}>{title}</h2>
          {!played && !both ? (
            <div className="fuse" role="timer" aria-label={`${Math.ceil(clamp(left, 0, LIMIT) / 1000)} seconds left`}>
              <i style={{ transform: `scaleX(${clamp(left / LIMIT)})` }} />
            </div>
          ) : (
            <p key={text}>{text}</p>
          )}
          {both && <p className="hush">{`${names[heavy]} ${pair[heavy].count > 1 ? 'are' : 'is'} heavier.`}</p>}
        </div>
      )}

      {begun && (
        <p className="tally">
          <span>
            You <b>{total[me]}</b>
          </span>
          <span className="nth">
            {step} of {STEPS}
          </span>
          <span>
            {other} <b>{total[them]}</b>
          </span>
        </p>
      )}
    </div>
  )
}
