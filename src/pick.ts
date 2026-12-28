import { clamp, lerp, pick, type Random } from './kit/maths.ts'
import { CLOSEST, crowds, thing, things, weigh, type Thing } from './things.ts'

/** What stands on one side of the scale: one of something, or a lot of them. */
export interface Load {
  thing: Thing
  count: number
  /** What all of it weighs. */
  kg: number
}

export type Pair = [Load, Load]

const whole = new Intl.NumberFormat('en-GB')

export const load = (thing: Thing, count = 1): Load => ({ thing, count, kg: thing.kg * count })

export const nameOf = ({ thing, count }: Load) => (count > 1 ? `${whole.format(count)} ${crowds[thing.id]}` : thing.name)

/** One true sentence about it. With a crowd, the useful one is what each of them weighs. */
export const factOf = ({ thing, count }: Load) => (count > 1 ? `One ${thing.name.replace(/^(An?|The|Your) /, '')} weighs ${weigh(thing.kg).join(' ')}.` : thing.fact)

/** The pair every new visitor meets first. */
export const opening: Pair = [load(thing('cloud')!), load(thing('airplane')!)]

export const ratio = ([a, b]: Pair) => Math.max(a.kg, b.kg) / Math.min(a.kg, b.kg)

/** The weight classes of boxing. Each one brings the two sides closer together. */
export const CLASSES: ReadonlyArray<{
  name: string
  says: string
  /** How many times heavier the heavy side is: the least, and the most. */
  low: number
  high: number
  /** How often there's a crowd on one side, from 0 to 1. */
  crowd: number
  /** Whether there can be a crowd on both sides. */
  both?: boolean
}> = [
  { name: 'Flyweight', says: 'Worlds apart', low: 8, high: 3000, crowd: 0 },
  { name: 'Bantamweight', says: 'Still far apart', low: 5, high: 300, crowd: 0 },
  { name: 'Featherweight', says: 'A little closer', low: 3.2, high: 60, crowd: 0 },
  { name: 'Lightweight', says: 'Crowds turn up', low: 3, high: 40, crowd: 0.55 },
  { name: 'Welterweight', says: 'Looks stop helping', low: 2.4, high: 14, crowd: 0.35 },
  { name: 'Middleweight', says: 'Now you have to multiply', low: 2, high: 8, crowd: 0.55 },
  { name: 'Cruiserweight', says: 'Less than five times apart', low: 1.7, high: 5, crowd: 0.6 },
  { name: 'Heavyweight', says: 'Less than four times apart', low: 1.4, high: 3.6, crowd: 0.7 },
  { name: 'Super heavyweight', says: 'Crowds against crowds', low: CLOSEST, high: 2.6, crowd: 0.85, both: true },
]

/** This many right in a row takes you up a class. */
export const ROUNDS = 5

/** True when a guess from looks alone would probably be wrong. */
function sly(a: Load, b: Load) {
  const [heavy, light] = a.kg > b.kg ? [a, b] : [b, a]
  return (heavy.thing.trick === 1 ? 1 : 0) + (light.thing.trick === -1 ? 1 : 0)
}

const COUNTS = [3, 5, 10, 20, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000, 50000, 100000, 1000000]

/** Something to weigh against `partner` that hasn't been used lately. */
export function challenger(random: Random, partner: Load, rank: number, wins: number, used: readonly string[]): Load {
  const { low: least, high: most, crowd, both } = CLASSES[rank]
  // Inside a class the pairs close in as well, a little with every win.
  const along = clamp(wins / ROUNDS)
  let [low, high] = [lerp(least * 1.25, least, along), 10 ** lerp(Math.log10(most), Math.log10(most) * 0.8, along)]
  const recent = new Set(used.slice(-60))
  const crowded = random() < crowd && (both || partner.count === 1)
  for (;;) {
    const fits: Load[] = []
    for (const other of things) {
      if (other === partner.thing || recent.has(other.id)) continue
      if (crowded && !crowds[other.id]) continue
      for (const count of crowded ? COUNTS : [1]) {
        const one = load(other, count)
        const times = ratio([partner, one])
        if (times >= CLOSEST && times >= low && times <= high) fits.push(one)
      }
    }
    if (fits.length > 2) {
      const odds = fits.map((other) => 1 + 2 * sly(partner, other))
      let at = random() * odds.reduce((sum, value) => sum + value, 0)
      return fits.find((_, i) => (at -= odds[i]) <= 0) ?? fits[0]
    }
    // Too few to choose from, so look a little wider.
    low = Math.max(CLOSEST, low * 0.7)
    high *= 2
    if (high > 1e16) recent.clear()
  }
}

export function firstPair(random: Random, rank: number): Pair {
  // Not the very lightest or heaviest, so there's room on both sides.
  const one = load(pick(random, things.slice(8, -8)))
  const two = challenger(random, one, rank, 0, [one.thing.id])
  return random() < 0.5 ? [one, two] : [two, one]
}

/** A shared link ends in #cloud-vs-airplane or #40-cat-vs-cow, so a friend gets the same question. */
export function pairFromAddress(hash: string): Pair | null {
  const [a, b] = hash.slice(1).split('-vs-').map((part): Load | null => {
    const one = thing(part)
    if (one) return load(one)
    const [, count, id] = part.match(/^(\d{1,7})-(.+)$/) ?? []
    const many = id ? thing(id) : undefined
    return many && crowds[many.id] && Number(count) > 1 ? load(many, Number(count)) : null
  })
  return a && b && a.thing !== b.thing && ratio([a, b]) >= CLOSEST ? [a, b] : null
}

const address = ({ thing, count }: Load) => (count > 1 ? `${count}-${thing.id}` : thing.id)
export const pairAddress = ([a, b]: Pair) => `#${address(a)}-vs-${address(b)}`
