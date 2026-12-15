import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarClock, CalendarPlus, CircleCheck, Clock, MapPin, Video, XCircle } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { useToast } from '../store/Toasts'
import { CLINIC, doctorById, SPECIALTIES } from '../data/clinic'
import type { Appointment } from '../data/types'
import { isWorkingDay, takenSlots } from '../data/availability'
import { combine, dayKey, fmt, formatSlot, fromDayKey, relativeDay } from '../lib/date'
import { navigate } from '../lib/router'
import { PageHeader } from '../components/ui/PageHeader'
import { Segmented } from '../components/ui/Segmented'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Calendar } from '../components/booking/Calendar'
import { TimeSlots } from '../components/booking/TimeSlots'
import { DoctorAvatar } from '../components/illustrations/DoctorAvatar'

type Tab = 'upcoming' | 'past' | 'cancelled'

function bucket(a: Appointment, now: Date): Tab {
  if (a.status === 'cancelled') return 'cancelled'
  if (a.status === 'completed' || new Date(a.start) < now) return 'past'
  return 'upcoming'
}

export function AppointmentsPage() {
  const { appointments, cancelAppointment, rescheduleAppointment } = useApp()
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('upcoming')
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [moving, setMoving] = useState<Appointment | null>(null)

  const now = useMemo(() => new Date(), [])
  const groups = useMemo(() => {
    const g: Record<Tab, Appointment[]> = { upcoming: [], past: [], cancelled: [] }
    for (const a of appointments) g[bucket(a, now)].push(a)
    g.upcoming.sort((a, b) => a.start.localeCompare(b.start))
    g.past.sort((a, b) => b.start.localeCompare(a.start))
    g.cancelled.sort((a, b) => b.start.localeCompare(a.start))
    return g
  }, [appointments, now])

  const list = groups[tab]
  const cancelling = cancelId ? appointments.find((a) => a.id === cancelId) : undefined

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Manage clinic and video visits. Changes are saved in this browser only."
        actions={
          <Button onClick={() => navigate('/book')} icon={<CalendarPlus className="size-4" />}>
            Book a visit
          </Button>
        }
      />
      <Segmented
        label="Appointment filter"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
          { value: 'past', label: 'Past', count: groups.past.length },
          { value: 'cancelled', label: 'Cancelled', count: groups.cancelled.length },
        ]}
      />

      <div className="mt-5">
        {list.length === 0 ? (
          <div className="card">
            <EmptyState
              title={tab === 'upcoming' ? 'Nothing booked yet' : tab === 'past' ? 'No past visits' : 'No cancelled visits'}
              body={tab === 'upcoming' ? 'When you book a visit it will show up here with a countdown on Home.' : 'Visits will appear here over time.'}
              action={tab === 'upcoming' ? <Button onClick={() => navigate('/book')}>Book a visit</Button> : undefined}
            />
          </div>
        ) : (
          <motion.ul layout className="grid gap-3">
            <AnimatePresence initial={true} mode="popLayout">
              {list.map((a, i) => {
                const d = doctorById(a.doctorId)
                if (!d) return null
                const when = new Date(a.start)
                return (
                  <motion.li
                    key={a.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                    exit={{ opacity: 0, x: -30, transition: { duration: 0.2 } }}
                    className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex items-center gap-4 sm:w-auto">
                      <div className={`grid w-16 shrink-0 place-items-center rounded-2xl py-2 text-center ${tab === 'upcoming' ? 'bg-brand-50 text-brand-800 dark:bg-brand-500/10 dark:text-brand-200' : 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300'}`}>
                        <span className="text-[11px] font-bold uppercase">{when.toLocaleDateString(undefined, { month: 'short' })}</span>
                        <span className="text-2xl leading-none font-extrabold">{when.getDate()}</span>
                        <span className="text-[11px] font-semibold">{when.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                      </div>
                      <DoctorAvatar doctor={d} className="size-14" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900 dark:text-white">{d.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {SPECIALTIES.find((s) => s.id === d.specialty)?.name} · {a.reason}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge tone={tab === 'upcoming' ? 'brand' : 'slate'}>
                          {relativeDay(when)} · {fmt.time(when)}
                        </Badge>
                        {a.visitType === 'video' ? (
                          <Badge tone="coral">
                            <Video className="size-3" aria-hidden /> Video
                          </Badge>
                        ) : (
                          <Badge>
                            <MapPin className="size-3" aria-hidden /> In clinic
                          </Badge>
                        )}
                        {tab === 'past' && <Badge tone="green">Completed</Badge>}
                        {tab === 'cancelled' && <Badge tone="rose">Cancelled</Badge>}
                      </div>
                    </div>
                    {tab === 'upcoming' && (
                      <div className="flex gap-2 sm:flex-col lg:flex-row">
                        <Button variant="secondary" size="sm" className="flex-1" onClick={() => setMoving(a)} icon={<CalendarClock className="size-4" />}>
                          Reschedule
                        </Button>
                        <Button variant="dangerGhost" size="sm" className="flex-1" onClick={() => setCancelId(a.id)} icon={<XCircle className="size-4" />}>
                          Cancel
                        </Button>
                      </div>
                    )}
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="card p-5" aria-labelledby="prep-title">
          <h2 id="prep-title" className="font-bold text-slate-900 dark:text-white">Before your visit</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {['Log a few home readings in Vitals', 'Write down questions for your doctor', 'Bring your medication list', 'For video visits, test your camera first'].map((t) => (
              <li key={t} className="flex gap-2.5">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5" aria-labelledby="clinic-title">
          <h2 id="clinic-title" className="font-bold text-slate-900 dark:text-white">{CLINIC.name}</h2>
          <p className="mt-1 text-xs text-slate-400">Fictional clinic for this demo</p>
          <dl className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-coral-500" aria-hidden />
              <dt className="sr-only">Address</dt>
              <dd>{CLINIC.address}</dd>
            </div>
            <div className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-coral-500" aria-hidden />
              <dt className="sr-only">Hours</dt>
              <dd>
                Mon–Sat, {formatSlot('08:30')} – {formatSlot('18:30')} · Video visits on most weekdays
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <ConfirmDialog
        open={!!cancelling}
        onClose={() => setCancelId(null)}
        title="Cancel this visit?"
        body={
          cancelling
            ? `Your visit with ${doctorById(cancelling.doctorId)?.name} on ${fmt.long(new Date(cancelling.start))} will be cancelled. You can book a new one at any time.`
            : ''
        }
        confirmLabel="Cancel visit"
        onConfirm={() => {
          if (!cancelling) return
          cancelAppointment(cancelling.id)
          toast({ title: 'Visit cancelled', body: 'Demo only — no clinic was notified.', tone: 'info' })
        }}
      />

      <RescheduleModal
        appointment={moving}
        onClose={() => setMoving(null)}
        onSave={(start) => {
          if (!moving) return
          rescheduleAppointment(moving.id, start)
          setMoving(null)
          toast({ title: 'Visit rescheduled', body: `${fmt.medium(new Date(start))} · ${fmt.time(new Date(start))}` })
        }}
      />
    </div>
  )
}

function RescheduleModal({ appointment, onClose, onSave }: { appointment: Appointment | null; onClose: () => void; onSave: (start: string) => void }) {
  const doctor = appointment ? doctorById(appointment.doctorId) : undefined
  const [day, setDay] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)

  const close = () => {
    setDay(null)
    setTime(null)
    onClose()
  }

  const currentKey = appointment ? dayKey(new Date(appointment.start)) : ''
  const taken = doctor && day ? takenSlots(doctor, fromDayKey(day)) : new Set<string>()

  return (
    <Modal
      open={!!appointment}
      onClose={close}
      title="Reschedule visit"
      description={doctor && appointment ? `${doctor.name} · currently ${fmt.medium(new Date(appointment.start))}, ${fmt.time(new Date(appointment.start))}` : undefined}
      size="lg"
    >
      {doctor && (
        <div className="grid gap-6 md:grid-cols-2">
          <Calendar
            value={day ?? currentKey}
            onChange={(k) => {
              setDay(k)
              setTime(null)
            }}
            isAvailable={(d) => isWorkingDay(doctor, d)}
          />
          <div>
            {day ? (
              <TimeSlots taken={taken} value={time} onChange={setTime} />
            ) : (
              <p className="grid h-full place-items-center rounded-3xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                Pick a new date to see open times.
              </p>
            )}
          </div>
        </div>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={close}>
          Keep current time
        </Button>
        <Button disabled={!day || !time} onClick={() => {
            if (!day || !time) return
            onSave(combine(day, time))
            setDay(null)
            setTime(null)
          }}>
          Save new time
        </Button>
      </div>
    </Modal>
  )
}
