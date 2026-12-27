import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bar } from './kit/Bar.tsx'
import { calm } from './kit/frame.ts'
import { Icon } from './kit/Icon.tsx'
import { recall, remember } from './kit/memory.ts'
import { share } from './kit/share.ts'
import { challenger, firstPair, opening, pairAddress, pairFromAddress, ratio, type Pair } from './pick.ts'
import { createScene, type Scene } from './scene.ts'
import * as sound from './sound.ts'
import { heft, weigh, type Thing } from './things.ts'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const picture = ({ id }: Thing) => files[`./pictures/${id}.webp`]

const ROLL = 0.55

type Phase = 'ask' | 'roll' | 'right' | 'wrong'

interface Round {
  pair: Pair
  /** The side that has just arrived. Its weight isn't known yet. Null when both are new. */
  fresh: 0 | 1 | null
}

const begin = (): Round => {
  const asked = pairFromAddress(location.hash)
  if (asked) return { pair: asked, fresh: null }
  return { pair: recall('heavier-met', false) ? firstPair(Math.random) : opening, fresh: null }
}

/** The weight, counted up as it's revealed. Heavier things are set in heavier type. */
function Weight({ kg, shown }: { kg: number; shown: boolean }) {
  const [number, unit] = weigh(kg)
  const digits = useRef<HTMLSpanElement>(null)
  const heavy = Math.round(200 + heft(kg) * 700)

  useEffect(() => {
    const text = digits.current
    if (!text || !shown || calm()) return
    const places = number.includes('.') ? 1 : 0
    const end = Number(number.replaceAll(',', ''))
    const style = new Intl.NumberFormat('en-GB', { minimumFractionDigits: places, maximumFractionDigits: places })
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / 520)
      const eased = 1 - (1 - t) ** 3
      text.textContent = t < 1 ? style.format(end * eased) : number
      text.style.fontWeight = String(Math.round(200 + (heavy - 200) * eased))
      if (t < 1) frame = requestAnimationFrame(step)
    })
    return () => {
      cancelAnimationFrame(frame)
      text.textContent = number
      text.style.fontWeight = String(heavy)
    }
  }, [shown, number, heavy])

  return (
    <span className="weight" style={{ '--long': Math.max(3, number.length) } as CSSProperties}>
      <span className="digits" ref={digits} style={{ fontWeight: shown ? heavy : 700 }}>
        {shown ? number : '?'}
      </span>
      <span className={shown ? 'unit' : 'unit unknown'}>{unit}</span>
    </span>
  )
}

export default function App() {
  const stage = useRef<HTMLDivElement>(null)
  const dust = useRef<HTMLCanvasElement>(null)
  const sign = useRef<HTMLSpanElement>(null)
  const scene = useRef<Scene>(null)
  const blocks = useRef<HTMLElement[]>([])
  const sprites = useRef<HTMLElement[]>([])
  const shadows = useRef<HTMLElement[]>([])
  const timers = useRef<number[]>([])
  const upcoming = useRef<Thing>(null)
  const used = useRef<string[]>([])

  const [round, setRound] = useState<Round>(begin)
  const [phase, setPhase] = useState<Phase>('ask')
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(() => recall('heavier-best', 0))
  const [record, setRecord] = useState(false)
  const [shared, setShared] = useState('')

  const { pair, fresh } = round
  const over = phase === 'right' || phase === 'wrong'
  const heavy = pair[0].kg > pair[1].kg ? 0 : 1

  const later = (seconds: number, run: () => void) => {
    timers.current.push(setTimeout(run, calm() ? 0 : seconds * 1000))
  }

  useEffect(() => sound.startSound(), [])
  useEffect(() => {
    sound.live.streak = streak
    sound.live.waiting = phase === 'roll'
  }, [streak, phase])

  // The opening pair, dropped once the pictures have arrived.
  const first = useRef(round)
  useEffect(() => {
    const parts = [0, 1].map((i) => ({ block: blocks.current[i], thing: sprites.current[i], shadow: shadows.current[i] })) as Parameters<typeof createScene>[3]
    const made = createScene(stage.current!, dust.current!, sign.current!, parts, ['#fff0f7', '#fffbe6'], { land: sound.land, stop: sound.clunk })
    scene.current = made
    const [a, b] = first.current.pair
    let here = true
    const ready = [a, b].map((thing) => {
      const image = new Image()
      image.src = picture(thing)
      return image.decode().catch(() => {})
    })
    void Promise.all(ready).then(() => {
      if (!here) return
      made.drop(0, a.kg, 0.1)
      made.drop(1, b.kg, 0.35)
    })
    const running = timers.current
    return () => {
      here = false
      for (const id of running) clearTimeout(id)
      running.length = 0
      made.dispose()
    }
  }, [])

  // Chooses and loads the next thing while this question is being thought about.
  useEffect(() => {
    for (const { id } of round.pair) if (!used.current.includes(id)) used.current.push(id)
    const stays = round.pair[round.fresh ?? 1]
    const next = challenger(Math.random, stays, streak + 1, used.current)
    upcoming.current = next
    new Image().src = picture(next)
    // Runs once for each question. The streak only changes with it.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  function choose(side: 0 | 1) {
    if (phase !== 'ask') return
    setPhase('roll')
    scene.current?.nudge(side)
    sound.roll(calm() ? 0.1 : ROLL)
    later(ROLL, () => {
      scene.current?.tip(heavy, ratio(pair))
      sound.tip(heavy, ratio(pair))
      if (side === heavy) {
        const now = streak + 1
        setPhase('right')
        setStreak(now)
        if (now > best) {
          setBest(now)
          setRecord(true)
          remember('heavier-best', now)
        }
        later(0.22, () => sound.right(now))
      } else {
        setPhase('wrong')
        sound.wrong()
      }
      remember('heavier-met', true)
    })
  }

  function next() {
    if (phase !== 'right') return
    const gone = (fresh === null ? 0 : 1 - fresh) as 0 | 1
    const arrives = upcoming.current!
    setPhase('ask')
    sound.fling()
    scene.current?.level()
    scene.current?.fling(gone)
    // While the old one is in the air, the question is about the pair that's coming.
    setRound((now) => ({ ...now, fresh: gone }))
    later(0.34, () => {
      setRound({ pair: gone === 0 ? [arrives, pair[1]] : [pair[0], arrives], fresh: gone })
      scene.current?.drop(gone, arrives.kg, 0.05)
    })
  }

  function again() {
    const start = firstPair(Math.random)
    history.replaceState(null, '', location.pathname + location.search)
    used.current = []
    setShared('')
    setStreak(0)
    setRecord(false)
    setPhase('ask')
    sound.fling()
    scene.current?.level()
    scene.current?.fling(0)
    scene.current?.fling(1)
    setRound((now) => ({ ...now, fresh: null }))
    later(0.38, () => {
      setRound({ pair: start, fresh: null })
      scene.current?.drop(0, start[0].kg, 0.05)
      scene.current?.drop(1, start[1].kg, 0.22)
    })
  }

  async function send() {
    sound.press()
    const [a, b] = pair.map(({ name }) => name[0].toLowerCase() + name.slice(1))
    const got = streak > 1 ? `I got ${streak} in a row, then this one caught me out.` : 'This one caught me out straight away.'
    const done = await share(`${got} Which is heavier: ${a} or ${b}?`, location.origin + location.pathname + pairAddress(pair))
    setShared(done === 'copied' ? 'Link copied' : '')
  }

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      const onButton = (event.target as HTMLElement).closest('button, a')
      if (event.key === 'ArrowLeft') choose(0)
      else if (event.key === 'ArrowRight') choose(1)
      else if ((event.key === 'Enter' || event.key === ' ') && !onButton) {
        event.preventDefault()
        if (phase === 'right') next()
        if (phase === 'wrong') again()
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const told = pair[fresh ?? heavy]
  const words =
    phase === 'right'
      ? { title: ratio(pair) < 1.6 ? 'Close, but right!' : ['Right!', 'Yes!', 'Correct!'][streak % 3], text: told.fact }
      : phase === 'wrong'
        ? { title: streak > 1 ? `You got ${streak} in a row` : streak ? 'You got one right' : 'Not that one', text: told.fact }
        : { title: 'Which is heavier?', text: streak > 1 ? `${streak} in a row` : streak ? 'One right so far' : 'Pick one to weigh them.' }

  return (
    <div className={`page is-${phase}`}>
      <div className="stage" ref={stage}>
        {pair.map((thing, i) => {
          const shown = over || (fresh !== null && fresh !== i)
          return (
            <button
              key={i}
              type="button"
              className={`side side-${i}`}
              onClick={() => (phase === 'ask' ? choose(i as 0 | 1) : next())}
              disabled={phase === 'roll' || phase === 'wrong'}
              aria-label={shown ? `${thing.name}, ${weigh(thing.kg).join(' ')}` : thing.name}
            >
              <span className="block" ref={(node) => void (blocks.current[i] = node!)}>
                <span className="spot">
                  <span className="shadow" ref={(node) => void (shadows.current[i] = node!)} />
                  <span className="thing" ref={(node) => void (sprites.current[i] = node!)}>
                    <img src={picture(thing)} alt="" draggable={false} />
                  </span>
                </span>
                <span className="label">
                  <span className="name">{thing.name}</span>
                  <Weight kg={thing.kg} shown={shown} />
                </span>
              </span>
            </button>
          )
        })}
        <canvas className="dust" ref={dust} aria-hidden="true" />
        <span className="sign" ref={sign} data-heavy={over ? heavy : undefined} aria-hidden="true">
          <span className="sign-or">or</span>
          <svg viewBox="0 0 24 24">
            <path d="M7 4.5 17 12 7 19.5" />
          </svg>
        </span>
      </div>

      <Bar name="Heavier">{best > 0 && <p className="best">Best {best}</p>}</Bar>

      <div className="ask" aria-live="polite">
        <h2 key={words.title}>{words.title}</h2>
        <p key={words.text}>{words.text}</p>
        {over && <p className="hush">{`${pair[heavy].name} is heavier.`}</p>}
      </div>

      <div className="acts">
        {phase === 'right' && (
          <button type="button" className="act" onClick={next}>
            Next
          </button>
        )}
        {phase === 'wrong' && (
          <>
            <button type="button" className="act" onClick={again}>
              Play again
            </button>
            <button type="button" className="act act-light" onClick={send}>
              <Icon name="share" />
              {shared || 'Ask a friend'}
            </button>
          </>
        )}
        {phase === 'ask' && streak === 0 && <p className="keys">Or press the left and right arrow keys.</p>}
        {record && phase === 'wrong' && <span className="hush">That’s your best yet.</span>}
      </div>
    </div>
  )
}
