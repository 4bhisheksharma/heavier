import { clamp, lerp, type Random } from './kit/maths.ts'
import { CLOSEST, thing, things, type Thing } from './things.ts'

export type Pair = [Thing, Thing]

/** The pair every new visitor meets first. */
export const opening: Pair = [thing('cloud')!, thing('airplane')!]

export const ratio = ([a, b]: Pair) => Math.max(a.kg, b.kg) / Math.min(a.kg, b.kg)

/** Pairs start far apart and get closer as the streak grows. */
export function range(streak: number): [number, number] {
  const hard = clamp(streak / 18)
  return [Math.max(CLOSEST, lerp(6, CLOSEST, clamp(streak / 8))), 10 ** lerp(3, 0.5, hard ** 0.7)]
}

/** True when a guess from looks alone would probably be wrong. */
function sly(a: Thing, b: Thing) {
  const [heavy, light] = a.kg > b.kg ? [a, b] : [b, a]
  return (heavy.trick === 1 ? 1 : 0) + (light.trick === -1 ? 1 : 0)
}

/** Something to weigh against `partner` that hasn't been used lately. */
export function challenger(random: Random, partner: Thing, streak: number, used: readonly string[]): Thing {
  let [low, high] = range(streak)
  const recent = new Set(used.slice(-60))
  for (;;) {
    const fits = things.filter((other) => {
      const times = ratio([partner, other])
      return other !== partner && !recent.has(other.id) && times >= CLOSEST && times >= low && times <= high
    })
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

export function firstPair(random: Random): Pair {
  // Not the very lightest or heaviest, so there's room on both sides.
  const middle = things.slice(8, -8)
  const one = middle[Math.floor(random() * middle.length)]
  const two = challenger(random, one, 0, [one.id])
  return random() < 0.5 ? [one, two] : [two, one]
}

/** A shared link ends in #cloud-vs-airplane, so a friend gets the same question. */
export function pairFromAddress(hash: string): Pair | null {
  const [a, b] = hash.slice(1).split('-vs-').map((id) => thing(id))
  return a && b && a !== b && ratio([a, b]) >= CLOSEST ? [a, b] : null
}

export const pairAddress = ([a, b]: Pair) => `#${a.id}-vs-${b.id}`
