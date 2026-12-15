import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'motion/react'

interface Props {
  value: number
  decimals?: number
  duration?: number
  className?: string
}

/** Animates a number from 0 (or its previous value) to `value`. */
export function CountUp({ value, decimals = 0, duration = 1.1, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const format = (v: number) => v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    if (reduce) {
      el.textContent = format(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    })
    from.current = value
    return () => controls.stop()
  }, [value, decimals, duration, reduce])

  return (
    <span ref={ref} className={className}>
      {value.toFixed(decimals)}
    </span>
  )
}
