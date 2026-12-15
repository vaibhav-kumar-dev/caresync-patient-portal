import { motion } from 'motion/react'
import { SLOT_GROUPS } from '../../data/availability'
import { formatSlot } from '../../lib/date'
import { cn } from '../../lib/cn'

interface Props {
  taken: Set<string>
  value: string | null
  onChange: (slot: string) => void
}

export function TimeSlots({ taken, value, onChange }: Props) {
  return (
    <div className="space-y-5">
      {SLOT_GROUPS.map((g, gi) => {
        const free = g.slots.filter((s) => !taken.has(s)).length
        return (
          <div key={g.label}>
            <p className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {g.label}
              <span className="font-medium normal-case">{free ? `${free} open` : 'Fully booked'}</span>
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {g.slots.map((s, i) => {
                const isTaken = taken.has(s)
                const selected = value === s
                return (
                  <motion.button
                    key={s}
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gi * 0.08 + i * 0.025 }}
                    whileTap={isTaken ? undefined : { scale: 0.95 }}
                    disabled={isTaken}
                    aria-pressed={selected}
                    onClick={() => onChange(s)}
                    className={cn(
                      'focus-ring rounded-xl border py-2.5 text-sm font-semibold tabular-nums transition-colors',
                      selected
                        ? 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/25 dark:border-brand-400 dark:bg-brand-400 dark:text-ink-950'
                        : isTaken
                          ? 'cursor-not-allowed border-dashed border-slate-200 text-slate-300 line-through dark:border-white/10 dark:text-slate-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-white/10 dark:bg-ink-850 dark:text-slate-200 dark:hover:border-brand-400 dark:hover:text-brand-300',
                    )}
                  >
                    {formatSlot(s)}
                  </motion.button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
