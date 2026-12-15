import type { Appointment, DoseStatus, Medication, VitalKind, VitalReading } from '../data/types'
import { VITALS } from '../data/vitals'
import { addDays, dayKey, startOfDay } from './date'

export function readingsOf(vitals: VitalReading[], kind: VitalKind, days?: number): VitalReading[] {
  const list = vitals.filter((v) => v.kind === kind)
  if (!days) return list
  const from = addDays(startOfDay(new Date()), -days).toISOString()
  return list.filter((v) => v.date >= from)
}

export function latestOf(vitals: VitalReading[], kind: VitalKind): VitalReading | undefined {
  const list = readingsOf(vitals, kind)
  return list[list.length - 1]
}

export type RangeStatus = 'in' | 'high' | 'low'

export function rangeStatus(r: VitalReading): RangeStatus {
  const meta = VITALS[r.kind]
  const [lo, hi] = meta.normal
  if (r.value > hi || (meta.normal2 && r.value2 !== undefined && r.value2 > meta.normal2[1])) return 'high'
  if (r.value < lo || (meta.normal2 && r.value2 !== undefined && r.value2 < meta.normal2[0])) return 'low'
  return 'in'
}

export function formatReading(r: VitalReading): string {
  const meta = VITALS[r.kind]
  const v = r.value.toFixed(meta.decimals)
  return r.value2 !== undefined ? `${v}/${r.value2}` : v
}

export function upcomingAppointments(list: Appointment[], now = new Date()): Appointment[] {
  return list
    .filter((a) => a.status === 'upcoming' && new Date(a.start) > now)
    .sort((a, b) => a.start.localeCompare(b.start))
}

export function doseKey(day: Date, medId: string, time: string): string {
  return `${dayKey(day)}|${medId}|${time}`
}

export interface Dose {
  key: string
  med: Medication
  time: string
}

export function dosesFor(meds: Medication[], day: Date): Dose[] {
  return meds
    .flatMap((med) => med.times.map((time) => ({ key: doseKey(day, med.id, time), med, time })))
    .sort((a, b) => a.time.localeCompare(b.time))
}

export function adherence(meds: Medication[], log: Record<string, DoseStatus>, days: number): number {
  const today = startOfDay(new Date())
  let taken = 0
  let total = 0
  for (let i = 0; i < days; i++) {
    for (const d of dosesFor(meds, addDays(today, -i))) {
      const s = log[d.key]
      if (i === 0 && !s) continue
      total++
      if (s === 'taken') taken++
    }
  }
  return total ? Math.round((taken / total) * 100) : 100
}

export function daysLeft(med: Medication): number {
  return Math.floor(med.pillsLeft / med.perDay)
}
