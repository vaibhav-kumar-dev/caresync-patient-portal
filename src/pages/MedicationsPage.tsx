import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleSlash, Pill, RefreshCw, Utensils } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { useToast } from '../store/Toasts'
import { MEDICATIONS } from '../data/seed'
import type { DoseStatus } from '../data/types'
import { addDays, formatSlot, isSameDay, startOfDay } from '../lib/date'
import { adherence, daysLeft, dosesFor, type Dose } from '../lib/health'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { CountUp } from '../components/ui/CountUp'
import { RefillModal } from '../components/shared/RefillModal'
import { rise, stagger } from '../components/ui/motion'
import { cn } from '../lib/cn'

const PERIODS = [
  { label: 'Morning', from: 0, to: 12 },
  { label: 'Afternoon', from: 12, to: 17 },
  { label: 'Evening & night', from: 17, to: 24 },
]

function AdherenceRing({ value, label }: { value: number; label: string }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="relative size-40">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="12" className="stroke-slate-100 dark:stroke-white/5" />
        <defs>
          <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#0d9488" />
          </linearGradient>
        </defs>
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#ring-g)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-3xl font-extrabold text-slate-900 tabular-nums dark:text-white">
            <CountUp value={value} />%
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  )
}

function TakeButton({ status, onToggle, name }: { status?: DoseStatus; onToggle: () => void; name: string }) {
  const taken = status === 'taken'
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.85 }}
      aria-pressed={taken}
      aria-label={taken ? `Undo: mark ${name} as not taken` : `Mark ${name} as taken`}
      className="focus-ring relative grid size-11 shrink-0 place-items-center rounded-full"
    >
      <AnimatePresence>
        {taken && (
          <motion.span
            key="ripple"
            className="absolute inset-0 rounded-full bg-emerald-400"
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>
      <motion.span
        className={cn('absolute inset-0 rounded-full border-2', taken ? 'border-emerald-500' : 'border-slate-300 dark:border-white/20')}
        animate={{ backgroundColor: taken ? '#10b981' : 'rgba(0,0,0,0)' }}
        transition={{ duration: 0.2 }}
      />
      <svg viewBox="0 0 24 24" className="relative size-5" aria-hidden>
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          fill="none"
          stroke={taken ? '#fff' : 'currentColor'}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-slate-300 dark:text-slate-600"
          initial={false}
          animate={{ pathLength: taken ? 1 : 0.999, opacity: taken ? 1 : 0.6 }}
          transition={{ duration: 0.35 }}
        />
      </svg>
    </motion.button>
  )
}

export function MedicationsPage() {
  const { doseLog, setDose, refillRequested } = useApp()
  const toast = useToast()
  const [refillOpen, setRefillOpen] = useState(false)
  const today = startOfDay(new Date())
  const doses = dosesFor(MEDICATIONS, today)
  const taken = doses.filter((d) => doseLog[d.key] === 'taken').length
  const todayPct = doses.length ? Math.round((taken / doses.length) * 100) : 0
  const weekPct = adherence(MEDICATIONS, doseLog, 7)
  const upNext = doses.find((d) => !doseLog[d.key])

  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const day = addDays(today, i - 6)
        const ds = dosesFor(MEDICATIONS, day)
        const t = ds.filter((d) => doseLog[d.key] === 'taken').length
        return { day, ratio: ds.length ? t / ds.length : 0 }
      }),
    [doseLog, today],
  )

  const toggle = (d: Dose, s: DoseStatus) => {
    const current = doseLog[d.key]
    const next = current === s ? null : s
    setDose(d.key, next)
    if (next === 'taken') toast({ title: `${d.med.name} taken`, body: `${d.med.dose} · ${formatSlot(d.time)}` })
    if (next === 'skipped') toast({ title: `${d.med.name} skipped`, body: 'Logged as skipped for today.', tone: 'warning' })
  }

  return (
    <div>
      <PageHeader
        title="Medications"
        subtitle="Your daily schedule. Fictional prescriptions for demo purposes."
        actions={
          <Button variant="secondary" onClick={() => setRefillOpen(true)} icon={<RefreshCw className="size-4" />}>
            Request refill
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card order-2 flex flex-col items-center p-6 lg:order-none" aria-labelledby="adh-title">
          <h2 id="adh-title" className="self-start text-base font-bold text-slate-900 dark:text-white">
            Adherence
          </h2>
          <div className="mt-4">
            <AdherenceRing value={todayPct} label={`${taken} of ${doses.length} today`} />
          </div>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            7-day adherence: <strong className="text-slate-900 dark:text-white">{weekPct}%</strong>
          </p>
          <ol className="mt-5 grid w-full grid-cols-7 gap-1.5" aria-label="Last 7 days">
            {week.map((w) => {
              const isToday = isSameDay(w.day, today)
              return (
                <li key={w.day.toISOString()} className="flex flex-col items-center gap-1.5">
                  <span className="relative h-16 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-white/5" title={`${Math.round(w.ratio * 100)}% taken`}>
                    <motion.span
                      className={cn('absolute inset-x-0 bottom-0 rounded-xl', isToday ? 'bg-coral-400' : 'bg-brand-400 dark:bg-brand-500')}
                      initial={{ height: 0 }}
                      animate={{ height: `${w.ratio * 100}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                  <span className={cn('text-[11px] font-semibold', isToday ? 'text-coral-600 dark:text-coral-300' : 'text-slate-400')}>
                    {w.day.toLocaleDateString(undefined, { weekday: 'narrow' })}
                  </span>
                  <span className="sr-only">{Math.round(w.ratio * 100)}% of doses taken</span>
                </li>
              )
            })}
          </ol>
          <div className="mt-6 w-full rounded-2xl bg-gradient-to-br from-brand-50 to-sky-50 p-4 dark:from-brand-500/10 dark:to-sky-500/5">
            <p className="text-xs font-bold tracking-wide text-brand-700 uppercase dark:text-brand-300">Up next</p>
            {upNext ? (
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                <strong className="text-slate-900 dark:text-white">{upNext.med.name}</strong> {upNext.med.dose} at {formatSlot(upNext.time)}
                {upNext.med.withFood ? ', with food' : ''}
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">All doses logged for today. Nice work!</p>
            )}
          </div>
        </motion.section>

        <motion.section variants={stagger} initial="hidden" animate="show" className="space-y-5 lg:col-span-2" aria-label="Today's schedule">
          {PERIODS.map((p) => {
            const list = doses.filter((d) => {
              const h = Number(d.time.split(':')[0])
              return h >= p.from && h < p.to
            })
            if (!list.length) return null
            return (
              <motion.div key={p.label} variants={rise} className="card p-4 sm:p-5">
                <h3 className="mb-3 text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">{p.label}</h3>
                <ul className="space-y-2">
                  {list.map((d) => {
                    const s = doseLog[d.key]
                    return (
                      <motion.li
                        key={d.key}
                        layout
                        className={cn(
                          'flex items-center gap-3 rounded-2xl p-3 transition-colors',
                          s === 'taken' ? 'bg-emerald-50/70 dark:bg-emerald-500/[0.07]' : s === 'skipped' ? 'bg-amber-50/70 dark:bg-amber-500/[0.07]' : 'bg-slate-50 dark:bg-white/[0.03]',
                        )}
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ backgroundColor: `${d.med.color}22`, color: d.med.color }}>
                          <Pill className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={cn('font-bold text-slate-900 dark:text-white', s === 'skipped' && 'text-slate-400 line-through dark:text-slate-500')}>{d.med.name}</p>
                          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold tabular-nums">{formatSlot(d.time)}</span>
                            <span>{d.med.dose}</span>
                            {d.med.withFood && (
                              <span className="inline-flex items-center gap-1">
                                <Utensils className="size-3" aria-hidden /> with food
                              </span>
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggle(d, 'skipped')}
                          aria-pressed={s === 'skipped'}
                          aria-label={s === 'skipped' ? `Undo skip for ${d.med.name}` : `Skip ${d.med.name}`}
                          className={cn(
                            'focus-ring hidden h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition sm:inline-flex',
                            s === 'skipped' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' : 'text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-white/5',
                          )}
                        >
                          <CircleSlash className="size-3.5" aria-hidden />
                          {s === 'skipped' ? 'Skipped' : 'Skip'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(d, 'skipped')}
                          aria-label={s === 'skipped' ? `Undo skip for ${d.med.name}` : `Skip ${d.med.name}`}
                          className={cn('focus-ring grid size-9 place-items-center rounded-xl sm:hidden', s === 'skipped' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'text-slate-400')}
                        >
                          <CircleSlash className="size-4" aria-hidden />
                        </button>
                        <TakeButton status={s} name={d.med.name} onToggle={() => toggle(d, 'taken')} />
                      </motion.li>
                    )
                  })}
                </ul>
              </motion.div>
            )
          })}
        </motion.section>
      </div>

      <section className="mt-8" aria-labelledby="list-title">
        <h2 id="list-title" className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Your medications
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MEDICATIONS.map((m, i) => {
            const left = daysLeft(m)
            const requested = refillRequested.includes(m.id)
            return (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="card relative flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-11 place-items-center rounded-2xl" style={{ backgroundColor: `${m.color}22`, color: m.color }}>
                    <Pill className="size-5" aria-hidden />
                  </span>
                  {requested ? (
                    <Badge tone="green">Refill requested</Badge>
                  ) : left <= 7 ? (
                    <motion.span animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
                      <Badge tone="coral">Refill soon</Badge>
                    </motion.span>
                  ) : null}
                </div>
                <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{m.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {m.dose} · {m.purpose}
                </p>
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>{m.pillsLeft} left</span>
                    <span>~{left} days</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                    <motion.div
                      className={cn('h-full rounded-full', left <= 7 ? 'bg-coral-500' : 'bg-brand-500')}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (left / 30) * 100)}%` }}
                      transition={{ duration: 0.9, delay: 0.2 + i * 0.05 }}
                    />
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </section>

      <RefillModal open={refillOpen} onClose={() => setRefillOpen(false)} />
    </div>
  )
}
