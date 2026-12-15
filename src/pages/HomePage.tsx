import { useState } from 'react'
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
import { dosesFor, latestOf, rangeStatus, readingsOf, upcomingAppointments } from '../lib/health'
import { navigate } from '../lib/router'
import { HeroArt } from '../components/illustrations/HeroArt'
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
      {/* Greeting */}
      <motion.section
        variants={rise}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-400 via-brand-500 to-teal-600 p-6 text-white shadow-lg shadow-brand-600/20 sm:p-8 dark:from-sky-600 dark:via-brand-700 dark:to-teal-800 dark:shadow-none"
      >
        <div className="relative z-10 max-w-lg">
          <p className="text-sm font-semibold text-white/80">{fmt.long(today)}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {greeting()}, {PATIENT.firstName}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/90 sm:text-base">
            {upcoming.length
              ? `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? 'visit' : 'visits'}`
              : 'No visits booked yet'}
            {' · '}
            {remaining ? `${remaining} ${remaining === 1 ? 'dose' : 'doses'} left today` : 'all doses logged today'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="white" onClick={() => navigate('/book')} icon={<CalendarPlus className="size-4" />}>
              Book a visit
            </Button>
            <Button variant="onBrand" onClick={() => navigate('/vitals')}>
              View vitals <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
        <HeroArt className="pointer-events-none absolute -right-10 -bottom-8 h-40 w-52 opacity-30 sm:right-4 sm:-bottom-4 sm:h-56 sm:w-72 sm:opacity-90" />
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Next appointment */}
        <motion.section variants={rise} className="card overflow-hidden lg:col-span-3" aria-labelledby="next-title">
          <div className="flex items-center justify-between px-6 pt-5">
            <h2 id="next-title" className="text-base font-bold text-slate-900 dark:text-white">
              Next appointment
            </h2>
            <a href="#/appointments" className="focus-ring rounded-lg text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
              All visits
            </a>
          </div>
          {next && nextDoctor ? (
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-4 rounded-3xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                <DoctorAvatar doctor={nextDoctor} className="size-16" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900 dark:text-white">{nextDoctor.name}</p>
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
              <div className="mt-4 flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-brand-600 to-teal-600 p-4 text-white sm:flex-row sm:items-center sm:justify-between dark:from-brand-700 dark:to-teal-800">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-white/80 uppercase">Starts in</p>
                  <p className="text-sm font-semibold">{fmt.medium(new Date(next.start))}</p>
                  <p className="text-xs text-white/75">{next.visitType === 'video' ? 'Link opens 10 min before (demo)' : CLINIC.name}</p>
                </div>
                <Countdown to={next.start} />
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
                className="focus-ring card flex flex-col items-start gap-3 p-4 text-left transition-shadow hover:shadow-lg"
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${q.tone}`}>
                  <q.icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900 dark:text-white">{q.label}</span>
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
          <h2 id="summary-title" className="text-base font-bold text-slate-900 dark:text-white">
            Health summary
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
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  <CountUp value={r.value} decimals={meta.decimals} />
                  {r.value2 !== undefined && (
                    <>
                      /<CountUp value={r.value2} />
                    </>
                  )}
                  <span className="ml-1 text-xs font-semibold text-slate-400">{meta.unit}</span>
                </p>
                <div className="mt-1">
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
            <h2 id="meds-title" className="text-base font-bold text-slate-900 dark:text-white">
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
              <li key={d.key} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-white/[0.03]">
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
