import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity, ArrowRight, CalendarPlus, Droplet, HeartPulse, MapPin, MessageCircle, Moon, Pill, Upload, Video,
} from 'lucide-react'
import { useApp } from '../store/AppStore'
import { CLINIC, PATIENT, doctorById, SPECIALTIES } from '../data/clinic'
import { MEDICATIONS } from '../data/seed'
import { VITALS } from '../data/vitals'
import type { VitalKind } from '../data/types'
import { fmt, formatSlot, relativeDay } from '../lib/date'
import { daysLeft, dosesFor, formatReading, latestOf, rangeStatus, readingsOf, upcomingAppointments } from '../lib/health'
import { navigate } from '../lib/router'
import { usePrefersReducedMotion } from '../lib/sceneActivity'
import { cn } from '../lib/cn'
import { XrayHero } from '../components/three/XrayHero'
import type { Hotspot, HotspotId } from '../components/three/hotspots'
import { ScanFrame } from '../components/illustrations/ScanFrame'
import { PulseLine } from '../components/illustrations/PulseLine'
import { VitalsTicker } from '../components/shared/VitalsTicker'
import { DoctorAvatar } from '../components/illustrations/DoctorAvatar'
import { Countdown } from '../components/shared/Countdown'
import { Sparkline } from '../components/shared/Sparkline'
import { RefillModal } from '../components/shared/RefillModal'
import { CountUp } from '../components/ui/CountUp'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { rise, stagger } from '../components/ui/motion'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

const TILE_ICONS: Record<VitalKind, typeof HeartPulse> = {
  heart: HeartPulse,
  bp: Activity,
  sugar: Droplet,
  weight: Activity,
  sleep: Moon,
}

const TILE_KINDS: VitalKind[] = ['heart', 'bp', 'sugar', 'sleep']

/** Body-map points on the x-ray figure, each tied to a reading from the store. */
const SPOT_LINKS: { id: HotspotId; area: string; kind?: VitalKind }[] = [
  { id: 'heart', area: 'Heart', kind: 'heart' },
  { id: 'lungs', area: 'Lungs' },
  { id: 'elbow', area: 'Arm cuff', kind: 'bp' },
  { id: 'abdomen', area: 'Pancreas', kind: 'sugar' },
  { id: 'head', area: 'Head', kind: 'sleep' },
  { id: 'knee', area: 'Knees', kind: 'weight' },
]

function useSpotCycle(ids: HotspotId[]) {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState<HotspotId>('heart')
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    if (pinned || reduced) return
    let interval = 0
    // start with the heart for a few seconds, then gently walk through the body map
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => setActive((a) => ids[(ids.indexOf(a) + 1) % ids.length]), 4000)
    }, 9000)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
    }
  }, [pinned, reduced, ids])
  const select = useCallback((id: HotspotId) => {
    setPinned(true)
    setActive(id)
  }, [])
  return [active, select] as const
}

export function HomePage() {
  const { appointments, vitals, doseLog } = useApp()
  const [refillOpen, setRefillOpen] = useState(false)
  const upcoming = upcomingAppointments(appointments)
  const next = upcoming[0]
  const nextDoctor = next ? doctorById(next.doctorId) : undefined
  const today = new Date()
  const doses = dosesFor(MEDICATIONS, today)
  const done = doses.filter((d) => doseLog[d.key]).length
  const remaining = doses.length - done

  const spots = useMemo<Hotspot[]>(
    () =>
      SPOT_LINKS.map(({ id, area, kind }) => {
        const r = kind ? latestOf(vitals, kind) : undefined
        if (!kind || !r) return { id, area, metric: 'Last physical', value: 'Clear', status: 'in' as const }
        const meta = VITALS[kind]
        return { id, area, metric: meta.label, value: `${formatReading(r)} ${meta.unit}`, status: rangeStatus(r) }
      }),
    [vitals],
  )
  const spotIds = useMemo(() => spots.map((s) => s.id), [spots])
  const [activeSpot, selectSpot] = useSpotCycle(spotIds)

  const ticker = useMemo(() => {
    const items = spots.filter((s) => s.metric !== 'Last physical').map((s) => `${s.metric} ${s.value}`)
    if (next && nextDoctor) items.push(`Next visit · ${nextDoctor.name} · ${relativeDay(new Date(next.start))} ${fmt.time(new Date(next.start))}`)
    items.push(`Doses today · ${done} of ${doses.length}`)
    const low = MEDICATIONS.filter((m) => daysLeft(m) <= 7).map((m) => `${m.name} · ${daysLeft(m)} days left`)
    return [...items, ...low]
  }, [spots, next, nextDoctor, done, doses.length])

  const quick = [
    { label: 'Book visit', sub: 'Clinic or video', icon: CalendarPlus, tone: 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300', onClick: () => navigate('/book') },
    { label: 'Message doctor', sub: 'Care team chat', icon: MessageCircle, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300', onClick: () => navigate('/messages') },
    {
      label: 'Upload report', sub: 'PDF or photo', icon: Upload, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
      onClick: () => {
        sessionStorage.setItem('caresync:intent', 'upload')
        navigate('/records')
      },
    },
    { label: 'Refill request', sub: 'Running low?', icon: Pill, tone: 'bg-coral-50 text-coral-700 dark:bg-coral-500/10 dark:text-coral-300', onClick: () => setRefillOpen(true) },
  ]

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      {/* Hero: greeting + holographic x-ray */}
      <motion.section variants={rise} className="card relative overflow-hidden" aria-labelledby="hero-title">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="relative z-10 p-6 pb-2 sm:p-9 sm:pb-4 lg:col-start-1 lg:row-start-1 lg:pb-0">
            <p className="eyebrow flex items-center gap-3">
              <span>{fmt.long(today)}</span>
              <span className="h-px w-8 bg-current opacity-40" aria-hidden />
              <span className="hidden sm:inline">Patient {PATIENT.id}</span>
            </p>
            <h1 id="hero-title" className="mt-4 font-display text-[3.25rem] leading-[0.92] tracking-[-0.015em] text-slate-900 sm:text-7xl dark:text-white">
              {greeting()},<br />
              <em className="bg-gradient-to-r from-brand-600 via-brand-500 to-coral-400 bg-clip-text pr-2 text-transparent dark:from-brand-300 dark:via-brand-200 dark:to-coral-300">
                {PATIENT.firstName}.
              </em>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {upcoming.length
                ? `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? 'visit' : 'visits'}`
                : 'No visits booked yet'}
              {' · '}
              {remaining ? `${remaining} ${remaining === 1 ? 'dose' : 'doses'} left today` : 'all doses logged today'}. Your body map shows the latest readings.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={() => navigate('/book')} icon={<CalendarPlus className="size-4" />}>
                Book a visit
              </Button>
              <Button variant="secondary" onClick={() => navigate('/vitals')}>
                View vitals <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="relative h-[24rem] sm:h-[28rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto lg:min-h-[33rem]">
            <div className="absolute inset-3 rounded-[1.5rem] bg-[radial-gradient(ellipse_at_50%_45%,rgba(14,165,183,0.14),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_45%,rgba(45,212,191,0.16),transparent_65%)]" aria-hidden />
            <ScanFrame />
            <XrayHero hotspots={spots} active={activeSpot} onSelect={selectSpot} />
          </div>

          <div className="relative z-10 px-6 pb-6 sm:px-9 sm:pb-9 lg:col-start-1 lg:row-start-2 lg:pt-6">
            <p className="mb-2.5 text-[11px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">Body map · tap a point</p>
            <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
              {spots.map((sp) => {
                const on = sp.id === activeSpot
                return (
                  <button
                    key={sp.id}
                    onClick={() => selectSpot(sp.id)}
                    onMouseEnter={() => selectSpot(sp.id)}
                    onFocus={() => selectSpot(sp.id)}
                    aria-pressed={on}
                    className={cn(
                      'focus-ring relative shrink-0 rounded-2xl border px-3 py-2 text-left transition-colors',
                      on
                        ? 'border-brand-300 bg-brand-50/90 dark:border-brand-400/40 dark:bg-brand-500/10'
                        : 'border-slate-200/70 bg-white/50 hover:border-brand-200 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15',
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span className={cn('size-1.5 rounded-full', sp.id === 'heart' ? 'bg-coral-500' : sp.id === 'lungs' ? 'bg-sky-500' : 'bg-brand-500')} aria-hidden />
                      {sp.area}
                    </span>
                    <span className="block font-display text-xl leading-tight whitespace-nowrap text-slate-900 dark:text-white">{sp.value}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </motion.section>

      <VitalsTicker items={ticker} />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Next appointment */}
        <motion.section variants={rise} className="card overflow-hidden lg:col-span-3" aria-labelledby="next-title">
          <div className="flex items-center justify-between px-6 pt-5">
            <h2 id="next-title" className="font-display text-2xl text-slate-900 dark:text-white">
              Next appointment
            </h2>
            <a href="#/appointments" className="focus-ring rounded-lg text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
              All visits
            </a>
          </div>
          {next && nextDoctor ? (
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/50 p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
                <DoctorAvatar doctor={nextDoctor} className="size-16" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{nextDoctor.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {SPECIALTIES.find((s) => s.id === nextDoctor.specialty)?.name} · {next.reason}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone="brand">
                      {relativeDay(new Date(next.start))} · {fmt.time(new Date(next.start))}
                    </Badge>
                    {next.visitType === 'video' ? (
                      <Badge tone="coral">
                        <Video className="size-3" aria-hidden /> Video visit
                      </Badge>
                    ) : (
                      <Badge>
                        <MapPin className="size-3" aria-hidden /> In clinic
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="relative mt-4 flex flex-col gap-4 overflow-hidden rounded-3xl bg-ink-900 p-4 text-white sm:flex-row sm:items-center sm:justify-between dark:bg-white/[0.04] dark:ring-1 dark:ring-white/10">
                <PulseLine className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-brand-400/40" />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-300 uppercase">Starts in</p>
                  <p className="font-display text-2xl leading-tight">{fmt.medium(new Date(next.start))}</p>
                  <p className="text-xs text-white/75">{next.visitType === 'video' ? 'Link opens 10 min before (demo)' : CLINIC.name}</p>
                </div>
                <div className="relative">
                  <Countdown to={next.start} />
                </div>
              </div>
            </div>
          ) : (
            <EmptyState title="No upcoming visits" body="Book a clinic or video visit in under a minute." action={<Button onClick={() => navigate('/book')}>Book a visit</Button>} />
          )}
        </motion.section>

        {/* Quick actions */}
        <motion.section variants={rise} className="lg:col-span-2" aria-labelledby="quick-title">
          <h2 id="quick-title" className="sr-only">
            Quick actions
          </h2>
          <div className="grid h-full grid-cols-2 gap-3">
            {quick.map((q) => (
              <motion.button
                key={q.label}
                onClick={q.onClick}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="focus-ring card group flex flex-col items-start justify-between gap-6 p-4 text-left transition-shadow hover:shadow-xl"
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${q.tone}`}>
                  <q.icon className="size-5" aria-hidden />
                </span>
                <span className="w-full">
                  <span className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">
                    {q.label}
                    <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{q.sub}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Health summary */}
      <motion.section variants={rise} aria-labelledby="summary-title">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="summary-title" className="font-display text-3xl text-slate-900 dark:text-white">
            Health <em className="text-brand-600 dark:text-brand-300">summary</em>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Latest readings · demo data</span>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {TILE_KINDS.map((kind) => {
            const meta = VITALS[kind]
            const r = latestOf(vitals, kind)
            if (!r) return null
            const status = rangeStatus(r)
            const Icon = TILE_ICONS[kind]
            const series = readingsOf(vitals, kind, 14).map((v) => v.value)
            return (
              <motion.a
                key={kind}
                href="#/vitals"
                whileHover={{ y: -3 }}
                className="focus-ring card group flex flex-col p-4 transition-shadow hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Icon className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
                    {meta.label}
                  </span>
                </div>
                <p className="mt-3 font-display text-4xl leading-none text-slate-900 tabular-nums dark:text-white">
                  <CountUp value={r.value} decimals={meta.decimals} />
                  {r.value2 !== undefined && (
                    <>
                      /<CountUp value={r.value2} />
                    </>
                  )}
                  <span className="ml-1 font-sans text-xs font-medium text-slate-400">{meta.unit}</span>
                </p>
                <div className="mt-2">
                  {status === 'in' ? <Badge tone="green">In range</Badge> : <Badge tone="amber">{status === 'high' ? 'Above range' : 'Below range'}</Badge>}
                </div>
                <Sparkline values={series} color="#0ea5b7" className="mt-3 h-9 w-full" />
              </motion.a>
            )
          })}
        </div>
      </motion.section>

      {/* Today's meds */}
      <motion.section variants={rise} className="card p-5 sm:p-6" aria-labelledby="meds-title">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="meds-title" className="font-display text-2xl text-slate-900 dark:text-white">
              Today&apos;s medications
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {done} of {doses.length} doses logged
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/medications')}>
            Open schedule
          </Button>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-teal-500"
            initial={{ width: 0 }}
            animate={{ width: `${doses.length ? (done / doses.length) * 100 : 0}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          />
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {doses.map((d) => {
            const s = doseLog[d.key]
            return (
              <li key={d.key} className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/50 px-3 py-2.5 dark:border-white/[0.05] dark:bg-white/[0.03]">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.med.color }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{d.med.name}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{formatSlot(d.time)}</span>
                </span>
                {s === 'taken' ? <Badge tone="green">Taken</Badge> : s === 'skipped' ? <Badge tone="amber">Skipped</Badge> : <Badge>Due</Badge>}
              </li>
            )
          })}
        </ul>
      </motion.section>

      <RefillModal open={refillOpen} onClose={() => setRefillOpen(false)} />
    </motion.div>
  )
}
