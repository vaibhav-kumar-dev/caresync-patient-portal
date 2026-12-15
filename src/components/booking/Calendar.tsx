import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, dayKey, fmt, isSameDay, startOfDay } from '../../lib/date'
import { IconButton } from '../ui/IconButton'
import { cn } from '../../lib/cn'

interface Props {
  value: string | null
  onChange: (key: string) => void
  isAvailable: (d: Date) => boolean
}

const WEEKDAYS = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'narrow' }))
const WEEKDAYS_LONG = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'long' }))

/** Month calendar with animated month switching and arrow-key navigation. */
export function Calendar({ value, onChange, isAvailable }: Props) {
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(() => {
    const base = value ? new Date(value) : today
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })
  const [dir, setDir] = useState(0)

  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const start = addDays(first, -first.getDay())
    return Array.from({ length: 42 }, (_, i) => addDays(start, i))
  }, [month])

  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1)
  const canPrev = month > minMonth
  const canNext = month < maxMonth

  const shift = (n: number) => {
    setDir(n)
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  }

  const onKey = (e: React.KeyboardEvent, d: Date) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (!(e.key in moves)) return
    e.preventDefault()
    const target = addDays(d, moves[e.key])
    if (target.getMonth() !== month.getMonth()) shift(target > d ? 1 : -1)
    window.setTimeout(() => {
      document.querySelector<HTMLButtonElement>(`[data-day="${dayKey(target)}"]`)?.focus()
    }, 60)
  }

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <IconButton label="Previous month" onClick={() => shift(-1)} disabled={!canPrev} className="disabled:opacity-30">
          <ChevronLeft className="size-5" />
        </IconButton>
        <div className="relative h-6 flex-1 overflow-hidden text-center">
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.p
              key={month.toISOString()}
              custom={dir}
              initial={{ y: dir >= 0 ? 16 : -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: dir >= 0 ? -16 : 16, opacity: 0 }}
              className="text-sm font-bold text-slate-900 dark:text-white"
              aria-live="polite"
            >
              {fmt.monthYear(month)}
            </motion.p>
          </AnimatePresence>
        </div>
        <IconButton label="Next month" onClick={() => shift(1)} disabled={!canNext} className="disabled:opacity-30">
          <ChevronRight className="size-5" />
        </IconButton>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400 uppercase" aria-hidden>
        {WEEKDAYS.map((w, i) => (
          <span key={i} className="py-1.5">
            {w}
          </span>
        ))}
      </div>
      <div className="relative overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={month.toISOString()}
            initial={{ x: dir * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir * -60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="grid grid-cols-7 gap-1"
            role="group"
            aria-label={fmt.monthYear(month)}
          >
            {days.map((d) => {
              const inMonth = d.getMonth() === month.getMonth()
              const available = inMonth && isAvailable(d)
              const key = dayKey(d)
              const selected = value === key
              const isToday = isSameDay(d, today)
              return (
                <button
                  key={key}
                  data-day={key}
                  type="button"
                  disabled={!available}
                  onClick={() => onChange(key)}
                  onKeyDown={(e) => onKey(e, d)}
                  aria-pressed={selected}
                  aria-label={`${WEEKDAYS_LONG[d.getDay()]}, ${fmt.long(d)}${available ? '' : ', unavailable'}`}
                  className={cn(
                    'focus-ring relative grid aspect-square place-items-center rounded-2xl text-sm font-semibold transition-colors',
                    !inMonth && 'invisible',
                    available
                      ? 'text-slate-800 hover:bg-brand-50 dark:text-slate-100 dark:hover:bg-brand-500/10'
                      : 'cursor-not-allowed text-slate-300 line-through decoration-slate-300/60 dark:text-slate-600 dark:decoration-slate-600/60',
                    selected && 'text-white hover:bg-transparent dark:text-ink-950',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="cal-selected"
                      className="absolute inset-0 rounded-2xl bg-brand-600 shadow-md shadow-brand-600/30 dark:bg-brand-400"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                    />
                  )}
                  <span className="relative">{d.getDate()}</span>
                  {available && !selected && <span className="absolute bottom-1.5 size-1 rounded-full bg-brand-400" aria-hidden />}
                  {isToday && !selected && <span className="absolute inset-0.5 rounded-2xl ring-1 ring-coral-400/70" aria-hidden />}
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-brand-400" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-md ring-1 ring-coral-400" /> Today
        </span>
      </div>
    </div>
  )
}
