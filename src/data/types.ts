export type SpecialtyId = 'general' | 'cardiology' | 'dermatology' | 'pediatrics' | 'orthopedics' | 'neurology' | 'ophthalmology' | 'ent'

export interface Specialty {
  id: SpecialtyId
  name: string
  blurb: string
}

export interface Doctor {
  id: string
  name: string
  specialty: SpecialtyId
  title: string
  rating: number
  reviews: number
  experience: number
  languages: string[]
  /** Weekdays (0 = Sunday) this doctor sees patients. */
  workDays: number[]
  video: boolean
  palette: { skin: string; hair: string; coat: string; bg: string }
  hairStyle: 'short' | 'long' | 'bun' | 'curly' | 'bald'
}

export type VisitType = 'clinic' | 'video'
export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled'

export interface Appointment {
  id: string
  doctorId: string
  start: string
  reason: string
  visitType: VisitType
  status: AppointmentStatus
}

export type VitalKind = 'heart' | 'bp' | 'sugar' | 'weight' | 'sleep'

export interface VitalReading {
  id: string
  kind: VitalKind
  date: string
  value: number
  /** Diastolic pressure for blood-pressure readings. */
  value2?: number
}

export interface Medication {
  id: string
  name: string
  dose: string
  purpose: string
  times: string[]
  withFood: boolean
  pillsLeft: number
  perDay: number
  color: string
}

export type DoseStatus = 'taken' | 'skipped'

export type RecordKind = 'lab' | 'prescription' | 'imaging' | 'visit' | 'upload'

export interface LabRow {
  test: string
  result: string
  unit: string
  range: string
  flag?: 'high' | 'low'
}

export interface HealthRecord {
  id: string
  kind: RecordKind
  title: string
  date: string
  doctorId?: string
  summary: string
  rows?: LabRow[]
  notes?: string[]
  fileSize?: number
}

export interface ChatMessage {
  id: string
  from: 'me' | 'doctor'
  text: string
  at: string
}
