import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Activity, Droplet, HeartPulse, Moon, Plus, Scale, type LucideIcon } from 'lucide-react'
import { useApp } from '../store/AppStore'
import type { VitalKind } from '../data/types'
import { VITALS, VITAL_ORDER } from '../data/vitals'
import { formatReading, latestOf, rangeStatus, readingsOf } from '../lib/health'
import { relativeDay, fmt } from '../lib/date'
import { useIsDark } from '../lib/theme'
import { PageHeader } from '../components/ui/PageHeader'
import { Segmented } from '../components/ui/Segmented'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { CountUp } from '../components/ui/CountUp'
import { VitalsChart, SERIES } from '../components/vitals/VitalsChart'
import { AddReadingModal } from '../components/vitals/AddReadingModal'
import { Sparkline } from '../components/shared/Sparkline'
import { HeartBadge } from '../components/three/HeartBadge'
import { cn } from '../lib/cn'

const ICONS: Record<VitalKind, LucideIcon> = { heart: HeartPulse, bp: Activity, sugar: Droplet, weight: Scale, sleep: Moon }
type Range = '7' | '30' | '90'

function StatusBadge({ status }: { status: 'in' | 'high' | 'low' }) {
  if (status === 'in') return <Badge tone="green">In range</Badge>
  return <Badge tone="amber">{status === 'high' ? 'Above range' : 'Below range'}</Badge>
}

export function VitalsPage() {
  const { vitals } = useApp()
  const dark = useIsDark()
  const [kind, setKind] = useState<VitalKind>('heart')
  const [range, setRange] = useState<Range>('30')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setLoading(true)
    const t = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(t)
  }, [kind, range])

  const meta = VITALS[kind]
  const days = Number(range)
  const readings = useMemo(() => readingsOf(vitals, kind, days), [vitals, kind, days])
  const stats = useMemo(() => {
    const vals = readings.map((r) => r.value)
    const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1)
    const vals2 = readings.map((r) => r.value2 ?? 0)
    const avg2 = vals2.reduce((a, b) => a + b, 0) / (vals2.length || 1)
    const inRange = readings.filter((r) => rangeStatus(r) === 'in').length
    return {
      avg, min: Math.min(...vals), max: Math.max(...vals),
      avg2, min2: Math.min(...vals2), max2: Math.max(...vals2),
      inRange: Math.round((inRange / (readings.length || 1)) * 100),
    }
  }, [readings])
  const recent = useMemo(() => [...readingsOf(vitals, kind)].reverse().slice(0, 6), [vitals, kind])
  const colors = dark ? SERIES.dark : SERIES.light

  return (
    <div>
      <PageHeader
        title="Vitals"
        subtitle="Trends from home readings. Shaded bands show typical ranges (illustrative only)."
        visual={<HeartBadge bpm={latestOf(vitals, 'heart')?.value ?? 72} />}
        actions={
          <Button onClick={() => setAdding(true)} icon={<Plus className="size-4" />}>
            Add reading
          </Button>
        }
      />

      {/* Metric picker */}
      <div className="-mx-4 overflow-x-auto px-4 py-1 no-scrollbar sm:-mx-1 sm:px-1">
        <div role="tablist" aria-label="Vital sign" className="flex gap-3 sm:grid sm:grid-cols-5">
          {VITAL_ORDER.map((k, i) => {
            const m = VITALS[k]
            const r = latestOf(vitals, k)
            const Icon = ICONS[k]
            const active = k === kind
            return (
              <motion.button
                key={k}
                role="tab"
                aria-selected={active}
                onClick={() => setKind(k)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'focus-ring card relative w-40 shrink-0 p-4 text-left transition-shadow hover:shadow-lg sm:w-auto',
                  active && 'ring-2 ring-brand-500 dark:ring-brand-400',
                )}
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Icon className={cn('size-4', active ? 'text-brand-600 dark:text-brand-300' : '')} aria-hidden />
                  {m.label}
                </span>
                <span className="mt-2 block font-display text-3xl leading-none text-slate-900 tabular-nums dark:text-white">
                  {r ? formatReading(r) : '—'}
                  <span className="ml-1 font-sans text-xs font-medium text-slate-400">{m.unit}</span>
                </span>
                {r && <span className="mt-1 block text-[11px] text-slate-400">{relativeDay(new Date(r.date))}</span>}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Main chart */}
      <section className="card mt-4 p-4 sm:p-6" aria-labelledby="chart-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="chart-title" className="font-display text-3xl text-slate-900 dark:text-white">
              {meta.label}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Last {days} days · {readings.length} readings · typical {meta.normal[0]}–{meta.normal[1]} {meta.unit}
            </p>
          </div>
          <Segmented
            label="Time range"
            size="sm"
            value={range}
            onChange={setRange}
            options={[
              { value: '7', label: '7D' },
              { value: '30', label: '30D' },
              { value: '90', label: '90D' },
            ]}
          />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Average', value: stats.avg, value2: stats.avg2, d: meta.decimals },
            { label: kind === 'bp' ? 'Lowest systolic' : 'Lowest', value: stats.min, d: meta.decimals },
            { label: kind === 'bp' ? 'Highest systolic' : 'Highest', value: stats.max, d: meta.decimals },
            { label: 'In range', value: stats.inRange, d: 0, suffix: '%' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/70 bg-white/50 px-4 py-3 dark:border-white/[0.05] dark:bg-white/[0.03]">
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</dt>
              <dd className="mt-1 font-display text-3xl leading-none text-slate-900 tabular-nums dark:text-white">
                <CountUp value={s.value} decimals={s.d} />
                {kind === 'bp' && s.value2 !== undefined && (
                  <>
                    /<CountUp value={s.value2} />
                  </>
                )}
                <span className="ml-1 font-sans text-xs font-medium text-slate-400">{s.suffix ?? meta.unit}</span>
              </dd>
            </div>
          ))}
        </dl>

        {kind === 'bp' && (
          <ul className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300" aria-label="Legend">
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-5 rounded-full" style={{ backgroundColor: colors.primary }} /> Systolic
            </li>
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-5 rounded-full" style={{ backgroundColor: colors.secondary }} /> Diastolic
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-5 rounded bg-emerald-500/15" /> Typical range
            </li>
          </ul>
        )}

        <div className="relative mt-4 h-72 sm:h-80">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="sk" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full items-end gap-2 pb-6" aria-label="Loading chart" role="status">
                {Array.from({ length: 18 }, (_, i) => (
                  <div key={i} className="skeleton flex-1 rounded-t-lg" style={{ height: `${35 + ((i * 37) % 50)}%` }} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={`${kind}-${range}`}
                initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="h-full"
              >
                <VitalsChart kind={kind} readings={readings} days={days} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Recent readings (table view) */}
        <section className="card overflow-hidden lg:col-span-3" aria-labelledby="recent-title">
          <h2 id="recent-title" className="px-6 pt-5 font-display text-2xl text-slate-900 dark:text-white">
            Recent {meta.label.toLowerCase()} readings
          </h2>
          <div className="overflow-x-auto">
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                  <th scope="col" className="px-6 py-2 font-semibold">Date</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Reading</th>
                  <th scope="col" className="px-6 py-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {recent.map((r) => (
                    <motion.tr key={r.id} layout initial={{ opacity: 0, backgroundColor: 'rgba(14,165,183,0.15)' }} animate={{ opacity: 1, backgroundColor: 'rgba(14,165,183,0)' }} transition={{ duration: 1.2 }} className="border-t border-slate-100 dark:border-white/5">
                      <td className="px-6 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {fmt.medium(new Date(r.date))}
                        {r.id.startsWith('vital') && <Badge tone="brand" className="ml-2">You added</Badge>}
                      </td>
                      <td className="px-3 py-3 font-bold whitespace-nowrap text-slate-900 tabular-nums dark:text-white">
                        {formatReading(r)} <span className="text-xs font-medium text-slate-400">{meta.unit}</span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <StatusBadge status={rangeStatus(r)} />
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>

        {/* All metrics at a glance */}
        <section className="card p-5 lg:col-span-2" aria-labelledby="glance-title">
          <h2 id="glance-title" className="font-display text-2xl text-slate-900 dark:text-white">
            30-day trends
          </h2>
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/5">
            {VITAL_ORDER.map((k) => {
              const vals = readingsOf(vitals, k, 30).map((r) => r.value)
              const Icon = ICONS[k]
              return (
                <li key={k}>
                  <button onClick={() => setKind(k)} className="focus-ring flex w-full items-center gap-3 rounded-xl py-3 text-left">
                    <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="w-24 text-sm font-semibold text-slate-700 dark:text-slate-200">{VITALS[k].short}</span>
                    <Sparkline values={vals} color={colors.primary} className="h-8 flex-1" />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <AddReadingModal open={adding} initialKind={kind} onClose={() => setAdding(false)} onSaved={(k) => setKind(k)} />
    </div>
  )
}
