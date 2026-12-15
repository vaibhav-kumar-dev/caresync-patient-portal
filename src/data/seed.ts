import type { Appointment, ChatMessage, HealthRecord, Medication } from './types'
import { addDays, combine, dayKey, startOfDay } from '../lib/date'

function at(daysFromToday: number, time: string): string {
  return combine(dayKey(addDays(startOfDay(new Date()), daysFromToday)), time)
}

export function seedAppointments(): Appointment[] {
  return [
    { id: 'a1', doctorId: 'd3', start: at(2, '10:30'), reason: 'Six-month blood pressure review', visitType: 'clinic', status: 'upcoming' },
    { id: 'a2', doctorId: 'd1', start: at(9, '16:30'), reason: 'Follow-up on lab results', visitType: 'video', status: 'upcoming' },
    { id: 'a3', doctorId: 'd5', start: at(-12, '09:30'), reason: 'Skin check', visitType: 'clinic', status: 'completed' },
    { id: 'a4', doctorId: 'd1', start: at(-34, '14:00'), reason: 'Annual physical', visitType: 'clinic', status: 'completed' },
    { id: 'a5', doctorId: 'd8', start: at(-20, '11:00'), reason: 'Recurring headaches', visitType: 'video', status: 'cancelled' },
  ]
}

export const MEDICATIONS: Medication[] = [
  { id: 'm1', name: 'Lisinopril', dose: '10 mg tablet', purpose: 'Blood pressure', times: ['08:00'], withFood: false, pillsLeft: 5, perDay: 1, color: '#0ea5b7' },
  { id: 'm2', name: 'Metformin', dose: '500 mg tablet', purpose: 'Blood sugar', times: ['08:00', '20:00'], withFood: true, pillsLeft: 38, perDay: 2, color: '#f2675a' },
  { id: 'm3', name: 'Vitamin D3', dose: '1000 IU capsule', purpose: 'Supplement', times: ['13:00'], withFood: true, pillsLeft: 9, perDay: 1, color: '#f59e0b' },
  { id: 'm4', name: 'Atorvastatin', dose: '20 mg tablet', purpose: 'Cholesterol', times: ['21:30'], withFood: false, pillsLeft: 52, perDay: 1, color: '#8b5cf6' },
]

/** Pre-filled dose history for the last 6 days so adherence has something to show. */
export function seedDoseLog(): Record<string, 'taken' | 'skipped'> {
  const log: Record<string, 'taken' | 'skipped'> = {}
  const today = startOfDay(new Date())
  for (let i = 1; i <= 6; i++) {
    const key = dayKey(addDays(today, -i))
    for (const m of MEDICATIONS) {
      for (const t of m.times) {
        const missed = (i === 2 && m.id === 'm3') || (i === 4 && t === '20:00')
        log[`${key}|${m.id}|${t}`] = missed ? 'skipped' : 'taken'
      }
    }
  }
  const now = new Date()
  const todayKey = dayKey(today)
  for (const m of MEDICATIONS) {
    for (const t of m.times) {
      const [h] = t.split(':').map(Number)
      if (h < now.getHours() && m.id !== 'm3') log[`${todayKey}|${m.id}|${t}`] = 'taken'
    }
  }
  return log
}

export function seedRecords(): HealthRecord[] {
  const d = (n: number) => addDays(startOfDay(new Date()), -n).toISOString()
  return [
    {
      id: 'r1', kind: 'lab', title: 'Comprehensive Metabolic Panel', date: d(6), doctorId: 'd1',
      summary: 'Fasting glucose slightly above range; kidney and liver markers normal.',
      rows: [
        { test: 'Glucose (fasting)', result: '104', unit: 'mg/dL', range: '70–99', flag: 'high' },
        { test: 'Creatinine', result: '0.9', unit: 'mg/dL', range: '0.6–1.2' },
        { test: 'Sodium', result: '139', unit: 'mmol/L', range: '135–145' },
        { test: 'Potassium', result: '4.2', unit: 'mmol/L', range: '3.5–5.1' },
        { test: 'ALT', result: '22', unit: 'U/L', range: '7–56' },
        { test: 'Calcium', result: '9.6', unit: 'mg/dL', range: '8.6–10.3' },
      ],
      notes: ['Demo note from Dr. Lucas Brennan: Let us recheck fasting glucose in 3 months.'],
    },
    {
      id: 'r2', kind: 'lab', title: 'Lipid Panel', date: d(6), doctorId: 'd1',
      summary: 'LDL improved since last test; HDL in a healthy range.',
      rows: [
        { test: 'Total cholesterol', result: '186', unit: 'mg/dL', range: '< 200' },
        { test: 'LDL', result: '112', unit: 'mg/dL', range: '< 100', flag: 'high' },
        { test: 'HDL', result: '58', unit: 'mg/dL', range: '> 40' },
        { test: 'Triglycerides', result: '131', unit: 'mg/dL', range: '< 150' },
      ],
      notes: ['Continue current statin dose. Recheck in 6 months.'],
    },
    {
      id: 'r3', kind: 'prescription', title: 'Prescription — Lisinopril 10 mg', date: d(12), doctorId: 'd3',
      summary: 'One tablet each morning. 30 tablets, 2 refills.',
      notes: ['Take one tablet by mouth every morning.', 'Quantity: 30 tablets · Refills: 2', 'Demo prescription — not valid at any pharmacy.'],
    },
    {
      id: 'r4', kind: 'imaging', title: 'Chest X-ray Report', date: d(41), doctorId: 'd1',
      summary: 'No acute findings. Heart size within normal limits.',
      notes: ['Findings: Lungs are clear. No effusion. Heart size normal.', 'Impression: No acute cardiopulmonary process.'],
    },
    {
      id: 'r5', kind: 'visit', title: 'Visit Summary — Skin Check', date: d(12), doctorId: 'd5',
      summary: 'Routine skin exam, no concerning lesions found.',
      notes: ['Full-body skin exam completed.', 'Plan: Annual check, daily SPF 30+.'],
    },
    {
      id: 'r6', kind: 'lab', title: 'Complete Blood Count', date: d(34), doctorId: 'd1',
      summary: 'All values within reference ranges.',
      rows: [
        { test: 'Hemoglobin', result: '14.1', unit: 'g/dL', range: '13.5–17.5' },
        { test: 'White blood cells', result: '6.4', unit: '10³/µL', range: '4.5–11.0' },
        { test: 'Platelets', result: '248', unit: '10³/µL', range: '150–400' },
        { test: 'Hematocrit', result: '42', unit: '%', range: '38.8–50.0' },
      ],
    },
    {
      id: 'r7', kind: 'prescription', title: 'Prescription — Metformin 500 mg', date: d(34), doctorId: 'd1',
      summary: 'One tablet twice daily with meals.',
      notes: ['Take one tablet with breakfast and dinner.', 'Quantity: 60 tablets · Refills: 3', 'Demo prescription — not valid at any pharmacy.'],
    },
  ]
}

export function seedMessages(): ChatMessage[] {
  const base = addDays(startOfDay(new Date()), -1)
  const t = (h: number, m: number) => {
    const d = new Date(base)
    d.setHours(h, m)
    return d.toISOString()
  }
  return [
    { id: 'c1', from: 'doctor', text: 'Hi Alex, your lab results are in. Overall things look good — fasting glucose is a little high, so let us talk about it at your follow-up.', at: t(15, 12) },
    { id: 'c2', from: 'me', text: 'Thanks! Should I change anything before then?', at: t(15, 40) },
    { id: 'c3', from: 'doctor', text: 'Keep taking your medication as prescribed and keep logging readings in CareSync. That gives us a clearer picture.', at: t(16, 5) },
  ]
}

export const DOCTOR_REPLIES: { match: RegExp; text: string }[] = [
  { match: /refill|prescription|medic|pill/i, text: 'Thanks for the note. I have flagged your refill request for the care team. (Demo auto-reply — nothing is actually sent.)' },
  { match: /appointment|book|resched|cancel|visit/i, text: 'You can book or move a visit from the Appointments tab at any time. (Demo auto-reply.)' },
  { match: /pain|hurt|chest|breath|emergenc/i, text: 'If you ever feel this is urgent, please call your local emergency number right away. (Demo auto-reply — this app cannot give medical advice.)' },
  { match: /result|lab|report|test/i, text: 'Your latest reports are in Records. We can go through them together at your next visit. (Demo auto-reply.)' },
  { match: /thank|thanks|great|ok/i, text: 'You are welcome! Have a good day. (Demo auto-reply.)' },
]

export const DEFAULT_REPLY = 'Thanks for your message. In a real portal, your care team would reply within 1–2 business days. (Demo auto-reply — no message is sent anywhere.)'
