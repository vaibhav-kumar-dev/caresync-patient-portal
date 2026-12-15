import type { VitalKind, VitalReading } from './types'
import { addDays, startOfDay } from '../lib/date'
import { seeded } from '../lib/random'

export interface VitalMeta {
  kind: VitalKind
  label: string
  short: string
  unit: string
  normal: [number, number]
  normal2?: [number, number]
  domain: [number, number]
  decimals: number
  min: number
  max: number
  hint: string
}

export const VITALS: Record<VitalKind, VitalMeta> = {
  heart: { kind: 'heart', label: 'Heart rate', short: 'Heart', unit: 'bpm', normal: [60, 100], domain: [50, 110], decimals: 0, min: 30, max: 220, hint: 'Resting, 30–220 bpm' },
  bp: { kind: 'bp', label: 'Blood pressure', short: 'BP', unit: 'mmHg', normal: [90, 120], normal2: [60, 80], domain: [60, 150], decimals: 0, min: 40, max: 250, hint: 'Systolic / diastolic' },
  sugar: { kind: 'sugar', label: 'Blood sugar', short: 'Glucose', unit: 'mg/dL', normal: [70, 140], domain: [60, 180], decimals: 0, min: 20, max: 600, hint: '20–600 mg/dL' },
  weight: { kind: 'weight', label: 'Weight', short: 'Weight', unit: 'kg', normal: [68, 76], domain: [66, 80], decimals: 1, min: 20, max: 300, hint: '20–300 kg' },
  sleep: { kind: 'sleep', label: 'Sleep', short: 'Sleep', unit: 'h', normal: [7, 9], domain: [4, 10], decimals: 1, min: 0, max: 16, hint: 'Hours slept, 0–16' },
}

export const VITAL_ORDER: VitalKind[] = ['heart', 'bp', 'sugar', 'weight', 'sleep']

/** 90 days of believable, deterministic readings ending yesterday. */
export function generateVitals(): VitalReading[] {
  const rand = seeded(20261215)
  const today = startOfDay(new Date())
  const out: VitalReading[] = []
  for (let i = 90; i >= 1; i--) {
    const day = addDays(today, -i)
    const iso = (h: number) => {
      const d = new Date(day)
      d.setHours(h, 0, 0, 0)
      return d.toISOString()
    }
    const trend = (90 - i) / 90
    const wave = Math.sin(i / 4.5)
    out.push({ id: `g-h-${i}`, kind: 'heart', date: iso(8), value: Math.round(72 + wave * 4 + (rand() - 0.5) * 10 - trend * 3) })
    out.push({
      id: `g-b-${i}`, kind: 'bp', date: iso(8),
      value: Math.round(128 - trend * 10 + wave * 3 + (rand() - 0.5) * 8),
      value2: Math.round(84 - trend * 6 + wave * 2 + (rand() - 0.5) * 6),
    })
    out.push({ id: `g-s-${i}`, kind: 'sugar', date: iso(7), value: Math.round(112 - trend * 8 + (rand() - 0.5) * 26) })
    out.push({ id: `g-w-${i}`, kind: 'weight', date: iso(7), value: Math.round((76.4 - trend * 2.6 + (rand() - 0.5) * 0.6) * 10) / 10 })
    out.push({ id: `g-z-${i}`, kind: 'sleep', date: iso(7), value: Math.round((7 + Math.sin(i / 3) * 0.6 + (rand() - 0.5) * 1.6) * 10) / 10 })
  }
  return out
}
