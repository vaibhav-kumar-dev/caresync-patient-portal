import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft, ArrowRight, Baby, Bone, Brain, Building2, CalendarDays, Clock, Ear, Eye, HeartPulse, LoaderCircle, Sparkles, Stethoscope, Video,
  type LucideIcon,
} from 'lucide-react'
import { DOCTORS, SPECIALTIES, CLINIC, doctorById } from '../data/clinic'
import type { Appointment, SpecialtyId, VisitType } from '../data/types'
import { isWorkingDay, takenSlots } from '../data/availability'
import { combine, fmt, formatSlot, fromDayKey } from '../lib/date'
import { navigate } from '../lib/router'
import { useApp } from '../store/AppStore'
import { useToast } from '../store/Toasts'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Stepper } from '../components/booking/Stepper'
import { DoctorCard } from '../components/booking/DoctorCard'
import { Calendar } from '../components/booking/Calendar'
import { TimeSlots } from '../components/booking/TimeSlots'
import { DoctorAvatar } from '../components/illustrations/DoctorAvatar'
import { SuccessBurst } from '../components/illustrations/SuccessBurst'
import { cn } from '../lib/cn'

export const SPECIALTY_ICONS: Record<SpecialtyId, LucideIcon> = {
  general: Stethoscope,
  cardiology: HeartPulse,
  dermatology: Sparkles,
  pediatrics: Baby,
  orthopedics: Bone,
  neurology: Brain,
  ophthalmology: Eye,
  ent: Ear,
}

const STEPS = ['Specialty', 'Doctor', 'Date', 'Time', 'Details', 'Confirm']

const slide = {
  enter: (dir: number) => ({ x: dir * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -48, opacity: 0 }),
}

interface Draft {
  specialty: SpecialtyId | null
  doctorId: string | null
  day: string | null
  time: string | null
  reason: string
  visitType: VisitType
}

const EMPTY: Draft = { specialty: null, doctorId: null, day: null, time: null, reason: '', visitType: 'clinic' }

export function BookPage() {
  const { bookAppointment } = useApp()
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [booked, setBooked] = useState<Appointment | null>(null)

  const doctor = draft.doctorId ? doctorById(draft.doctorId) : undefined
  const doctors = DOCTORS.filter((d) => d.specialty === draft.specialty)
  const taken = useMemo(() => (doctor && draft.day ? takenSlots(doctor, fromDayKey(draft.day)) : new Set<string>()), [doctor, draft.day])
  const reasonError = draft.reason.trim().length < 5 ? 'Please add a short reason (at least 5 characters).' : ''

  const go = (to: number) => {
    setDir(to > step ? 1 : -1)
    setStep(to)
  }

  const update = (patch: Partial<Draft>, advance = false) => {
    setDraft((d) => ({ ...d, ...patch }))
    if (advance) window.setTimeout(() => go(step + 1), 180)
  }

  const canContinue = [
    !!draft.specialty,
    !!draft.doctorId,
    !!draft.day,
    !!draft.time,
    !reasonError,
    true,
  ][step]

  const confirm = () => {
    if (!doctor || !draft.day || !draft.time) return
    setSaving(true)
    window.setTimeout(() => {
      const appt = bookAppointment({
        doctorId: doctor.id,
        start: combine(draft.day!, draft.time!),
        reason: draft.reason.trim(),
        visitType: draft.visitType,
      })
      setSaving(false)
      setBooked(appt)
      toast({ title: 'Visit booked', body: `${doctor.name} · ${fmt.medium(new Date(appt.start))}` })
    }, 900)
  }

  if (booked && doctor) {
    const when = new Date(booked.start)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card mx-auto flex max-w-lg flex-col items-center px-6 py-10 text-center">
        <SuccessBurst />
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          You&apos;re all set!
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {booked.visitType === 'video' ? 'Video visit' : 'In-clinic visit'} with {doctor.name}
          <br />
          <strong className="text-slate-800 dark:text-slate-100">
            {fmt.long(when)} at {fmt.time(when)}
          </strong>
        </motion.p>
        <p className="mt-3 text-xs text-slate-400">Demo booking — no clinic was contacted.</p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95 }} className="mt-7 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={() => navigate('/appointments')}>View appointments</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setBooked(null)
              setDraft(EMPTY)
              setTouched(false)
              setStep(0)
            }}
          >
            Book another
          </Button>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <div>
      <PageHeader title="Book a visit" subtitle={`${CLINIC.name} · fictional clinic, demo bookings only`} />
      <div className="card p-4 sm:p-6">
        <Stepper steps={STEPS} current={step} onJump={go} />
        <div className="relative mt-6 min-h-[22rem] overflow-hidden">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 0 && (
                <section aria-labelledby="s0">
                  <h2 id="s0" className="mb-4 text-lg font-bold text-slate-900 dark:text-white">What kind of care do you need?</h2>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {SPECIALTIES.map((s, i) => {
                      const Icon = SPECIALTY_ICONS[s.id]
                      const active = draft.specialty === s.id
                      return (
                        <motion.button
                          key={s.id}
                          type="button"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.035 }}
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.97 }}
                          aria-pressed={active}
                          onClick={() => update({ specialty: s.id, doctorId: draft.specialty === s.id ? draft.doctorId : null, day: null, time: null }, true)}
                          className={cn(
                            'focus-ring flex flex-col items-start gap-3 rounded-3xl border p-4 text-left transition-colors',
                            active
                              ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10'
                              : 'border-slate-200 bg-white hover:border-brand-300 dark:border-white/10 dark:bg-ink-850 dark:hover:border-brand-400/50',
                          )}
                        >
                          <span className={cn('grid size-11 place-items-center rounded-2xl', active ? 'bg-brand-600 text-white dark:bg-brand-400 dark:text-ink-950' : 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300')}>
                            <Icon className="size-5" aria-hidden />
                          </span>
                          <span>
                            <span className="block text-sm font-bold text-slate-900 dark:text-white">{s.name}</span>
                            <span className="block text-xs text-slate-500 dark:text-slate-400">{s.blurb}</span>
                          </span>
                        </motion.button>
                      )
                    })}
                  </div>
                </section>
              )}

              {step === 1 && (
                <section aria-labelledby="s1">
                  <h2 id="s1" className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Choose a doctor</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {doctors.map((d, i) => (
                      <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                        <DoctorCard
                          doctor={d}
                          selected={draft.doctorId === d.id}
                          onSelect={() =>
                            update({ doctorId: d.id, day: draft.doctorId === d.id ? draft.day : null, time: null, visitType: d.video ? draft.visitType : 'clinic' }, true)
                          }
                        />
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {step === 2 && doctor && (
                <section aria-labelledby="s2" className="grid gap-6 md:grid-cols-[1fr_16rem]">
                  <div>
                    <h2 id="s2" className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Pick a date</h2>
                    <div className="max-w-md">
                      <Calendar value={draft.day} onChange={(day) => update({ day, time: null }, true)} isAvailable={(d) => isWorkingDay(doctor, d)} />
                    </div>
                  </div>
                  <DoctorAside doctorId={doctor.id} />
                </section>
              )}

              {step === 3 && doctor && draft.day && (
                <section aria-labelledby="s3" className="grid gap-6 md:grid-cols-[1fr_16rem]">
                  <div>
                    <h2 id="s3" className="text-lg font-bold text-slate-900 dark:text-white">Pick a time</h2>
                    <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">{fmt.long(fromDayKey(draft.day))}</p>
                    <TimeSlots taken={taken} value={draft.time} onChange={(time) => update({ time }, true)} />
                  </div>
                  <DoctorAside doctorId={doctor.id} />
                </section>
              )}

              {step === 4 && doctor && (
                <section aria-labelledby="s4" className="max-w-xl">
                  <h2 id="s4" className="mb-4 text-lg font-bold text-slate-900 dark:text-white">A few details</h2>
                  <label htmlFor="reason" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Reason for visit
                  </label>
                  <textarea
                    id="reason"
                    rows={3}
                    maxLength={200}
                    value={draft.reason}
                    onChange={(e) => update({ reason: e.target.value })}
                    onBlur={() => setTouched(true)}
                    placeholder="e.g. Follow-up on blood pressure readings"
                    aria-invalid={touched && !!reasonError}
                    aria-describedby="reason-help"
                    className={cn('field resize-none', touched && reasonError && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15')}
                  />
                  <div id="reason-help" className="mt-1.5 flex justify-between text-xs">
                    <span className={touched && reasonError ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-400'}>
                      {touched && reasonError ? reasonError : 'Avoid sharing real health details — this is a demo.'}
                    </span>
                    <span className="text-slate-400 tabular-nums">{draft.reason.length}/200</span>
                  </div>

                  <fieldset className="mt-6">
                    <legend className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Visit type</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {([
                        { v: 'clinic', label: 'In clinic', sub: CLINIC.name, icon: Building2 },
                        { v: 'video', label: 'Video visit', sub: doctor.video ? 'Join from any device' : 'Not offered by this doctor', icon: Video },
                      ] as const).map((o) => {
                        const active = draft.visitType === o.v
                        const disabled = o.v === 'video' && !doctor.video
                        return (
                          <label
                            key={o.v}
                            className={cn(
                              'relative flex cursor-pointer items-center gap-3 rounded-3xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500',
                              active ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10' : 'border-slate-200 dark:border-white/10',
                              disabled && 'cursor-not-allowed opacity-50',
                            )}
                          >
                            <input type="radio" name="visitType" value={o.v} checked={active} disabled={disabled} onChange={() => update({ visitType: o.v })} className="sr-only" />
                            <span className={cn('grid size-11 place-items-center rounded-2xl', active ? 'bg-brand-600 text-white dark:bg-brand-400 dark:text-ink-950' : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-300')}>
                              <o.icon className="size-5" aria-hidden />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-bold text-slate-900 dark:text-white">{o.label}</span>
                              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{o.sub}</span>
                            </span>
                            {active && <motion.span layoutId="visit-dot" className="absolute top-3 right-3 size-2.5 rounded-full bg-brand-500" />}
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                </section>
              )}

              {step === 5 && doctor && draft.day && draft.time && (
                <section aria-labelledby="s5" className="max-w-xl">
                  <h2 id="s5" className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Review & confirm</h2>
                  <div className="rounded-3xl border border-slate-200 p-5 dark:border-white/10">
                    <div className="flex items-center gap-4">
                      <DoctorAvatar doctor={doctor} className="size-14" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{doctor.name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{doctor.title}</p>
                      </div>
                    </div>
                    <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                      <Summary icon={CalendarDays} label="Date" value={fmt.long(fromDayKey(draft.day))} />
                      <Summary icon={Clock} label="Time" value={formatSlot(draft.time)} />
                      <Summary icon={draft.visitType === 'video' ? Video : Building2} label="Visit type" value={draft.visitType === 'video' ? 'Video visit' : `In clinic · ${CLINIC.name}`} />
                      <Summary icon={Stethoscope} label="Reason" value={draft.reason.trim()} />
                    </dl>
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">This is a demo booking. Nothing is sent to a clinic and no real appointment is made.</p>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-white/5">
          <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0 || saving} icon={<ArrowLeft className="size-4" />}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => {
                if (step === 4) setTouched(true)
                if (canContinue) go(step + 1)
              }}
              disabled={step !== 4 && !canContinue}
            >
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button variant="coral" onClick={confirm} disabled={saving} icon={saving ? <LoaderCircle className="size-4 animate-spin" /> : undefined}>
              {saving ? 'Booking…' : 'Confirm booking'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function Summary({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/[0.03]">
      <Icon className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="font-semibold break-words text-slate-900 dark:text-white">{value}</dd>
      </div>
    </div>
  )
}

function DoctorAside({ doctorId }: { doctorId: string }) {
  const d = doctorById(doctorId)
  if (!d) return null
  return (
    <aside className="hidden h-fit rounded-3xl bg-slate-50 p-4 md:block dark:bg-white/[0.03]">
      <DoctorAvatar doctor={d} className="size-14" />
      <p className="mt-3 font-bold text-slate-900 dark:text-white">{d.name}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{d.title}</p>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Sees patients on {d.workDays.map((w) => new Date(2024, 0, 7 + w).toLocaleDateString(undefined, { weekday: 'short' })).join(', ')}.
      </p>
    </aside>
  )
}
