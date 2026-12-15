import type { Doctor } from './types'
import { addDays, dayKey, startOfDay } from '../lib/date'
import { hashString } from '../lib/random'

export const SLOT_GROUPS: { label: string; slots: string[] }[] = [
  { label: 'Morning', slots: ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'] },
  { label: 'Afternoon', slots: ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30'] },
  { label: 'Evening', slots: ['16:30', '17:00', '17:30', '18:00'] },
]

const ALL_SLOTS = SLOT_GROUPS.flatMap((g) => g.slots)

/** Can a visit be booked with this doctor on this date (within the next 60 days, with a free slot)? */
export function isWorkingDay(doctor: Doctor, date: Date, today = startOfDay(new Date())): boolean {
  const d = startOfDay(date)
  if (d < today || d > addDays(today, 60)) return false
  if (!doctor.workDays.includes(d.getDay())) return false
  // A few deterministic "fully booked" days so the calendar feels real.
  if (hashString(doctor.id + dayKey(d)) % 7 === 0) return false
  const taken = takenSlots(doctor, d)
  return ALL_SLOTS.some((s) => !taken.has(s))
}

/** Deterministic set of already-taken slots for a doctor on a day. */
export function takenSlots(doctor: Doctor, date: Date): Set<string> {
  const taken = new Set<string>()
  for (const s of ALL_SLOTS) {
    if (hashString(doctor.id + dayKey(date) + s) % 5 < 2) taken.add(s)
  }
  const now = new Date()
  if (dayKey(now) === dayKey(date)) {
    for (const s of ALL_SLOTS) {
      const [h, m] = s.split(':').map(Number)
      if (h * 60 + m <= now.getHours() * 60 + now.getMinutes() + 60) taken.add(s)
    }
  }
  return taken
}

export function nextAvailable(doctor: Doctor): Date | null {
  const today = startOfDay(new Date())
  for (let i = 0; i <= 60; i++) {
    const d = addDays(today, i)
    if (isWorkingDay(doctor, d, today)) return d
  }
  return null
}
