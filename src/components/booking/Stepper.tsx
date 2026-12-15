import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

export function Stepper({ steps, current, onJump }: { steps: string[]; current: number; onJump: (i: number) => void }) {
  return (
    <nav aria-label="Booking steps">
      <p className="mb-2 text-xs font-semibold text-slate-500 sm:hidden dark:text-slate-400">
        Step {current + 1} of {steps.length} · {steps[current]}
      </p>
      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-slate-200/70 sm:hidden dark:bg-white/5">
        <motion.div className="h-full rounded-full bg-brand-500" animate={{ width: `${((current + 1) / steps.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
      </div>
      <ol className="hidden items-center gap-2 sm:flex">
        {steps.map((s, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={s} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                disabled={!done}
                onClick={() => onJump(i)}
                aria-current={active ? 'step' : undefined}
                className="focus-ring flex items-center gap-2 rounded-full pr-1 disabled:cursor-default"
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors',
                    done && 'bg-brand-600 text-white dark:bg-brand-400 dark:text-ink-950',
                    active && 'bg-brand-100 text-brand-700 ring-2 ring-brand-500 dark:bg-brand-500/15 dark:text-brand-300',
                    !done && !active && 'bg-slate-100 text-slate-400 dark:bg-white/5',
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn('hidden text-xs font-semibold md:block', active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400')}>{s}</span>
              </button>
              {i < steps.length - 1 && (
                <span className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.span className="absolute inset-y-0 left-0 bg-brand-500" initial={false} animate={{ width: done ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
