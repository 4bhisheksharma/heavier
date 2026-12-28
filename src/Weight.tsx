import { useEffect, useRef, type CSSProperties } from 'react'
import { calm } from './kit/frame.ts'
import { heft, weigh } from './things.ts'

/** The weight, counted up as it's revealed. Heavier things are set in heavier type. */
export function Weight({ kg, shown }: { kg: number; shown: boolean }) {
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
